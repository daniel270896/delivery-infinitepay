import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { generateCheckoutLink, generateOrderNSU, INFINITEPAY_CONFIG } from "./infinitepay";
import { sendOrderConfirmationEmail, sendPaymentConfirmationEmail } from "./email";
import { sendOrderConfirmationWhatsApp, sendOrderNotificationToRestaurant, sendPaymentConfirmationWhatsApp } from "./whatsapp-baileys";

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

    // Admin: listar todos (incluindo inativos)
    adminList: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
      return db.getAllProducts();
    }),

    // Admin: criar produto
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.number().int().min(1), // em centavos
        category: z.string().min(1),
        imageUrl: z.string().optional(),
        active: z.number().int().default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.createProduct(input);
        return { success: true };
      }),

    // Admin: atualizar produto
    update: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        price: z.number().int().min(1).optional(),
        category: z.string().min(1).optional(),
        imageUrl: z.string().optional(),
        active: z.number().int().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const { id, ...data } = input;
        await db.updateProduct(id, data);
        return { success: true };
      }),

    // Admin: excluir produto (soft delete)
    delete: protectedProcedure
      .input(z.number().int())
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.deleteProduct(input);
        return { success: true };
      }),

    // Admin: upload de imagem do produto
    uploadImage: protectedProcedure
      .input(z.object({
        fileName: z.string(),
        fileBase64: z.string(), // base64 da imagem
        mimeType: z.string().default('image/jpeg'),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const buffer = Buffer.from(input.fileBase64, 'base64');
        const key = `products/${Date.now()}-${input.fileName}`;
        const { url } = await storagePut(key, buffer, input.mimeType);
        return { url };
      }),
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
            productName: product.name,
            quantity: item.quantity,
            unitPrice: product.price, // stored in centavos in DB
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
        // InfinitePay expects price in centavos (integer)
        const checkoutItems = items.map((item) => ({
          quantity: item.quantity,
          price: item.unitPrice, // already in centavos from DB
          description: item.productName || `Produto ${item.productId}`,
        }));

        const appUrl = process.env.APP_URL || "https://eradoxispayment.manus.space";
        const webhookUrl = `${appUrl}/api/webhook/infinitepay`;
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
