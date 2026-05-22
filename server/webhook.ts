/**
 * Webhook handler for InfinitePay payment confirmations
 */

import { Express } from "express";
import * as db from "./db";

export interface WebhookPayload {
  handle: string;
  order_nsu: string;
  transaction_nsu: string;
  slug: string;
  receipt_url: string;
  capture_method: "pix" | "credit_card";
  paid: boolean;
  amount: number;
  paid_amount: number;
  installments: number;
}

export function registerWebhookRoutes(app: Express) {
  app.post("/api/webhook/infinitepay", async (req, res) => {
    try {
      const payload: WebhookPayload = req.body;

      console.log("[Webhook] Received InfinitePay webhook:", {
        orderNSU: payload.order_nsu,
        transactionNSU: payload.transaction_nsu,
        paid: payload.paid,
      });

      // Validate required fields
      if (!payload.order_nsu || !payload.transaction_nsu) {
        console.error("[Webhook] Missing required fields");
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Find order by NSU
      const order = await db.getOrderByNSU(payload.order_nsu);
      if (!order) {
        console.error("[Webhook] Order not found:", payload.order_nsu);
        return res.status(404).json({ error: "Order not found" });
      }

      // Check if transaction already exists
      const existingTransaction = await db.getTransactionByNSU(payload.transaction_nsu);
      if (existingTransaction) {
        console.log("[Webhook] Transaction already processed:", payload.transaction_nsu);
        return res.status(200).json({ success: true, message: "Transaction already processed" });
      }

      // Update order status based on payment result
      const newStatus = payload.paid ? "paid" : "cancelled";
      await db.updateOrderWithWebhookData(
        order.id,
        JSON.stringify(payload),
        newStatus,
        payload.capture_method
      );

      // Create transaction record
      await db.createTransaction({
        orderId: order.id,
        transactionNSU: payload.transaction_nsu,
        slug: payload.slug,
        capturedAt: payload.paid ? new Date() : undefined,
        paidAmount: payload.paid_amount,
        installments: payload.installments,
        captureMethod: payload.capture_method,
      });

      console.log("[Webhook] Order updated successfully:", {
        orderId: order.id,
        status: newStatus,
        transactionNSU: payload.transaction_nsu,
      });

      // Return success response
      res.status(200).json({
        success: true,
        orderId: order.id,
        status: newStatus,
      });
    } catch (error) {
      console.error("[Webhook] Error processing webhook:", error);
      res.status(500).json({
        error: error instanceof Error ? error.message : "Internal server error",
      });
    }
  });
}
