import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { updateOrderStatus, getOrderById } from "./db";
import { getDb } from "./db";
import { orders } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Orders API - updateOrderStatus", () => {
  let testOrderId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const nsu = `TEST-UPDATE-${Date.now()}`;
    
    await db.insert(orders).values({
      orderNSU: nsu,
      handle: "eradoxis",
      customerName: "Test Customer",
      customerEmail: "test@example.com",
      customerPhone: "11999999999",
      customerAddress: "Test Address",
      status: "pending",
      totalAmount: 10000,
      paymentMethod: "credit_card",
      webhookData: "{}",
    });

    const orders_result = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNSU, nsu))
      .limit(1);

    if (orders_result.length > 0) {
      testOrderId = orders_result[0].id;
    } else {
      throw new Error("Failed to create test order");
    }
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;

    await db.delete(orders).where(eq(orders.id, testOrderId));
  });

  it("should update order status successfully", async () => {
    const result = await updateOrderStatus(testOrderId, "paid");

    expect(result).toBeDefined();

    const updatedOrder = await getOrderById(testOrderId);
    expect(updatedOrder?.status).toBe("paid");
  });

  it("should return null when updating non-existent order", async () => {
    const result = await updateOrderStatus(99999, "preparing");

    expect(result).toBeNull();
  });

  it("should update status to multiple valid statuses", async () => {
    const statuses = ["preparing", "shipped", "delivered"];

    for (const status of statuses) {
      const result = await updateOrderStatus(testOrderId, status);
      expect(result).toBeDefined();

      const updatedOrder = await getOrderById(testOrderId);
      expect(updatedOrder?.status).toBe(status);
    }
  });

  it("should handle cancelled status", async () => {
    const result = await updateOrderStatus(testOrderId, "cancelled");

    expect(result).toBeDefined();

    const updatedOrder = await getOrderById(testOrderId);
    expect(updatedOrder?.status).toBe("cancelled");
  });
});
