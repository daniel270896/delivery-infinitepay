/**
 * Webhook handler for InfinitePay payment confirmations
 * Implements the InfinitePay Checkout Integrado specification
 */

import { Express, Request, Response } from "express";
import * as crypto from "crypto";
import * as db from "./db";

interface WebhookPayload {
  invoice_slug: string;
  amount: number;
  paid_amount: number;
  installments: number;
  capture_method: "pix" | "credit_card";
  transaction_nsu: string;
  order_nsu: string;
  receipt_url: string;
  items: Array<{
    quantity: number;
    price: number;
    description: string;
  }>;
}

interface WebhookResponse {
  success: boolean;
  message?: string | null;
}

/**
 * Validate webhook signature using HMAC-SHA256
 * InfinitePay sends signature in X-Infinitepay-Signature header
 */
function validateWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  if (!secret) {
    console.warn("[Webhook] INFINITEPAY_WEBHOOK_SECRET not configured, skipping signature validation");
    return true;
  }

  try {
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error("[Webhook] Signature validation error:", error);
    return false;
  }
}

/**
 * Register webhook routes
 */
export function registerWebhookRoutes(app: Express) {
  /**
   * POST /api/webhook/infinitepay
   * Receives payment status updates from InfinitePay
   * 
   * InfinitePay sends the webhook payload as JSON in the request body
   * Expected response: { "success": true, "message": null }
   */
  app.post("/api/webhook/infinitepay", async (req: Request, res: Response<WebhookResponse>) => {
    try {
      const payload: WebhookPayload = req.body;
      const signature = req.headers["x-infinitepay-signature"] as string;
      const rawBody = JSON.stringify(payload);

      console.log("[Webhook] Received InfinitePay webhook:", {
        invoice_slug: payload.invoice_slug,
        order_nsu: payload.order_nsu,
        capture_method: payload.capture_method,
        transaction_nsu: payload.transaction_nsu,
      });

      // Validate webhook signature if secret is configured
      const webhookSecret = process.env.INFINITEPAY_WEBHOOK_SECRET;
      if (signature && webhookSecret) {
        if (!validateWebhookSignature(rawBody, signature, webhookSecret)) {
          console.error("[Webhook] Invalid signature");
          return res.status(200).json({ success: false, message: "Invalid signature" });
        }
      }

      // Validate required fields
      if (!payload.order_nsu) {
        console.error("[Webhook] Missing order_nsu in payload");
        return res.status(200).json({ success: false, message: "Missing order_nsu" });
      }

      if (!payload.transaction_nsu) {
        console.error("[Webhook] Missing transaction_nsu in payload");
        return res.status(200).json({ success: false, message: "Missing transaction_nsu" });
      }

      const orderId = parseInt(payload.order_nsu, 10);
      if (isNaN(orderId)) {
        console.error("[Webhook] Invalid order_nsu format:", payload.order_nsu);
        return res.status(200).json({ success: false, message: "Invalid order_nsu format" });
      }

      // Fetch order from database
      const order = await db.getOrderById(orderId);
      if (!order) {
        console.error("[Webhook] Order not found:", orderId);
        return res.status(200).json({ success: false, message: "Pedido não encontrado" });
      }

      // Check for duplicate payment processing
      if (order.payment_transaction_nsu === payload.transaction_nsu && order.payment_status !== "pending") {
        console.log("[Webhook] Payment already processed:", payload.transaction_nsu);
        return res.status(200).json({ success: true, message: null });
      }

      // Map capture_method to payment status
      // InfinitePay sends capture_method but we infer payment_status from the webhook being sent
      // (webhook is sent when payment is approved)
      const paymentStatus = "approved"; // InfinitePay only sends webhook when payment is successful
      const orderStatus = "paid";

      // Update order with payment information
      await db.updateOrderPaymentStatus(
        orderId,
        paymentStatus,
        orderStatus,
        payload.invoice_slug,
        payload.transaction_nsu
      );

      console.log("[Webhook] Order updated successfully:", {
        orderId,
        paymentStatus,
        orderStatus,
        invoice_slug: payload.invoice_slug,
        transaction_nsu: payload.transaction_nsu,
        capture_method: payload.capture_method,
      });

      // Respond immediately with 200 and success: true
      return res.status(200).json({ success: true, message: null });
    } catch (error) {
      console.error("[Webhook] Error processing webhook:", error);
      // Still return 200 to acknowledge receipt (InfinitePay will retry on non-200)
      return res.status(200).json({ success: false, message: "Internal error" });
    }
  });
}
