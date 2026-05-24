/**
 * InfinitePay Checkout REST Endpoint
 * Handles creation of payment links via InfinitePay API
 */

import { Express, Request, Response } from "express";
import * as db from "./db";

interface CheckoutRequest {
  orderId: number;
}

interface CheckoutResponse {
  checkout_url?: string;
  orderId?: number;
  payment_reference?: string;
  error?: string;
}

/**
 * Register checkout routes
 */
export function registerCheckoutRoutes(app: Express) {
  /**
   * POST /api/checkout
   * Creates a payment link via InfinitePay API
   */
  app.post("/api/checkout", async (req: Request, res: Response<CheckoutResponse>) => {
    try {
      const { orderId } = req.body as CheckoutRequest;

      // Validate input
      if (!orderId || typeof orderId !== "number") {
        return res.status(400).json({ error: "orderId é obrigatório e deve ser um número" });
      }

      // Fetch order from database
      const order = await db.getOrderById(orderId);

      if (!order) {
        return res.status(404).json({ error: "Pedido não encontrado" });
      }

      // Validate order status
      if (order.status === "paid") {
        return res.status(400).json({ error: "Pedido já foi pago" });
      }

      if (order.status === "cancelled") {
        return res.status(400).json({ error: "Pedido foi cancelado" });
      }

      // Get InfinitePay credentials from environment
      const INFINITEPAY_API_URL = process.env.INFINITEPAY_API_URL;
      const INFINITEPAY_API_KEY = process.env.INFINITEPAY_API_KEY;
      const INFINITEPAY_HANDLE = process.env.INFINITEPAY_HANDLE;

      if (!INFINITEPAY_API_URL || !INFINITEPAY_HANDLE) {
        console.error("[Checkout] InfinitePay credentials not configured");
        return res.status(500).json({ error: "Servidor não configurado para pagamentos" });
      }

      // Calculate total amount in cents
      const totalAmountCents = Math.round(order.totalAmount * 100);

      // Prepare payload for InfinitePay API
      const checkoutPayload: Record<string, any> = {
        handle: process.env.INFINITEPAY_HANDLE || "eradoxis",
        order_nsu: orderId.toString(),
        redirect_url: `${process.env.APP_URL || "https://eradoxispayment.manus.space"}/order-confirmation?orderId=${orderId}`,
        webhook_url: `${process.env.APP_URL || "https://eradoxispayment.manus.space"}/api/webhook/infinitepay`,
        items: [
          {
            quantity: 1,
            price: totalAmountCents,
            description: `Pedido Era do Xis #${orderId}`,
          },
        ],
      };

      // Add optional customer data if available
      if (order.customerName || order.customerEmail || order.customerPhone) {
        checkoutPayload.customer = {
          name: order.customerName || "",
          email: order.customerEmail || "",
          phone_number: order.customerPhone || "",
        };
      }

      // Add optional address data if available
      if (order.customerAddress) {
        checkoutPayload.address = {
          street: order.customerAddress || "",
          cep: "",
          neighborhood: "",
          number: "",
          complement: "",
        };
      }

      // Call InfinitePay API
      const apiUrl = `https://api.infinitepay.io/invoices/public/checkout/links`;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      // Note: InfinitePay API doesn't require authentication header
      // The handle identifies the account

      const ipResponse = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(checkoutPayload),
      });

      if (!ipResponse.ok) {
        const errorText = await ipResponse.text();
        console.error("[Checkout] InfinitePay API error:", errorText);
        return res.status(500).json({ error: "Não foi possível criar o checkout" });
      }

      const ipData = await ipResponse.json();
      const checkoutUrl = ipData.url; // InfinitePay returns 'url' field
      const paymentSlug = ipData.slug || ""; // Store slug for webhook validation

      if (!checkoutUrl) {
        console.error("[Checkout] InfinitePay response missing checkout_url:", ipData);
        return res.status(500).json({ error: "Resposta da InfinitePay sem checkout_url" });
      }

      // Update order with payment info
      await db.updateOrderPaymentInfo(
        orderId,
        "infinitepay",
        paymentSlug || "",
        "pending"
      );

      // Return checkout URL to frontend
      return res.status(200).json({
        checkout_url: checkoutUrl,
        orderId,
        payment_reference: paymentSlug,
      });
    } catch (error) {
      console.error("[Checkout] Error:", error);
      return res.status(500).json({ error: "Erro interno ao criar checkout" });
    }
  });
}
