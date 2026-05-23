import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { generateCheckoutLink, generateOrderNSU, INFINITEPAY_CONFIG } from "./infinitepay";
import { sendOrderConfirmationEmail, sendPaymentConfirmationEmail } from "./email";
import { sendOrderConfirmationWhatsApp, sendOrderNotificationToRestaurant } from "./whatsapp";
import { sendOrderNotification, sendOrderStatusUpdate, isWhatsAppConnected } from "./whatsapp-baileys";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  products: router({
    list: publicProcedure.query(() => db.getProducts()),
    getById: publicProcedure.input(z.number()).query(({ input }) => db.getProductById(input)),
  }),

  addOns: router({
    list: publicProcedure.query(() => db.getAddOns()),
    getByProductId: publicProcedure.input(z.number()).query(({ input }) => db.getAddOnsByProductId(input)),
  }),

  orders: router({
    create: publicProcedure
      .input(
        z.object({
          customerName: z.string().min(1),
          customerEmail: z.string().email(),
          customerPhone: z.string().min(1),
          customerAddress: z.string().min(1),
          items: z.array(
            z.object({
              productId: z.number(),
              quantity: z.number().min(1),
            })
          ),
          redirectUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const orderNSU = generateOrderNSU();
        let totalAmount = 0;
        const items = [];

        // Fetch product details and calculate total
        for (const item of input.items) {
          const product = await db.getProductById(item.productId);
          if (!product) {
            throw new Error(`Product ${item.productId} not found`);
          }
          const subtotal = product.price * item.quantity;
          totalAmount += subtotal;
          items.push({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: product.price,
            subtotal,
          });
        }

        // Create order in database
        await db.createOrder({
          orderNSU,
          handle: INFINITEPAY_CONFIG.handle,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          customerAddress: input.customerAddress,
          totalAmount,
          status: "pending",
        });

        // Get the created order
        const order = await db.getOrderByNSU(orderNSU);
        if (!order) throw new Error("Failed to create order");

        // Create order items
        for (const item of items) {
          await db.createOrderItem({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          });
        }

        // Generate checkout link
        const checkoutItems = items.map((item) => ({
          quantity: item.quantity,
          price: item.unitPrice,
          description: `Product ${item.productId}`,
        }));

        const webhookUrl = `${process.env.VITE_FRONTEND_FORGE_API_URL || "http://localhost:3000"}/api/webhook/infinitepay`;
        const checkoutResult = await generateCheckoutLink({
          handle: INFINITEPAY_CONFIG.handle,
          items: checkoutItems,
          order_nsu: orderNSU,
          redirect_url: input.redirectUrl,
          webhook_url: webhookUrl,
        });

        if (!checkoutResult.success) {
          throw new Error(checkoutResult.error || "Failed to generate checkout link");
        }

        // Send order confirmation email
        await sendOrderConfirmationEmail({
          orderNSU,
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          items: items.map((item) => ({
            name: `Product ${item.productId}`,
            quantity: item.quantity,
            price: item.unitPrice,
          })),
          total: totalAmount,
          deliveryAddress: input.customerAddress,
          estimatedDeliveryTime: "30 minutos",
        }).catch((err) => console.error("Failed to send email:", err));

        // Send order confirmation WhatsApp
        await sendOrderConfirmationWhatsApp({
          orderNSU,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          items: items.map((item) => ({
            name: `Product ${item.productId}`,
            quantity: item.quantity,
            price: item.unitPrice,
          })),
          total: totalAmount,
          deliveryAddress: input.customerAddress,
          restaurantPhone: process.env.RESTAURANT_PHONE || "",
        }).catch((err) => console.error("Failed to send WhatsApp:", err));

        // Send notification to restaurant
        await sendOrderNotificationToRestaurant({
          orderNSU,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          items: items.map((item) => ({
            name: `Product ${item.productId}`,
            quantity: item.quantity,
            price: item.unitPrice,
          })),
          total: totalAmount,
          deliveryAddress: input.customerAddress,
          restaurantPhone: process.env.RESTAURANT_PHONE || "",
        }).catch((err) => console.error("Failed to notify restaurant:", err));

        return {
          orderId: order.id,
          orderNSU,
          checkoutUrl: checkoutResult.checkout_url,
          slug: checkoutResult.slug,
        };
      }),

    getById: publicProcedure.input(z.number()).query(async ({ input }) => {
      const order = await db.getOrderById(input);
      if (!order) return null;

      const items = await db.getOrderItems(input);
      return { ...order, items };
    }),

    getByNSU: publicProcedure.input(z.string()).query(async ({ input }) => {
      const order = await db.getOrderByNSU(input);
      if (!order) return null;

      const items = await db.getOrderItems(order.id);
      return { ...order, items };
    }),

    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized");
      }
      const orders = await db.getAllOrders();
      return orders;
    }),
    updateStatus: protectedProcedure
      .input(z.object({ orderId: z.number(), status: z.enum(["pending", "paid", "preparing", "shipped", "delivered", "cancelled"]) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        const result = await db.updateOrderStatus(input.orderId, input.status);
        if (!result) {
          throw new Error("Order not found");
        }
        return result;
      }),
    cancel: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized");
        }
        const result = await db.updateOrderStatus(input.orderId, "cancelled");
        if (!result) {
          throw new Error("Order not found");
        }
        return result;
      }),
  }),

  ratings: router({
    create: publicProcedure
      .input(z.object({ orderId: z.number(), rating: z.number().min(1).max(5), comment: z.string().optional() }))
      .mutation(async ({ input }) => {
        return db.createRating(input);
      }),
    getByOrderId: publicProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ input }) => {
        return db.getRatingsByOrderId(input.orderId);
      }),
  }),

  productRatings: router({
    create: publicProcedure
      .input(z.object({
        productId: z.number(),
        orderId: z.number(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createProductRating(input);
      }),
    getByProductId: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return db.getProductRatingsByProductId(input);
      }),
    getByOrderId: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return db.getProductRatingsByOrderId(input);
      }),
    getAverageRating: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return db.getAverageProductRating(input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
