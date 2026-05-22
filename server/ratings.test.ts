import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createRating, getRatingsByOrderId } from "./db";
import { getDb } from "./db";
import { orders, ratings } from "../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Ratings API", () => {
  let testOrderId: number;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const nsu = `TEST-RATING-${Date.now()}`;
    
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

    await db.delete(ratings).where(eq(ratings.orderId, testOrderId));
    await db.delete(orders).where(eq(orders.id, testOrderId));
  });

  it("should create a rating for an order", async () => {
    const result = await createRating({
      orderId: testOrderId,
      rating: 5,
      comment: "Excellent delivery!",
    });

    expect(result).toBeDefined();
  });

  it("should throw error when creating rating for non-existent order", async () => {
    try {
      await createRating({
        orderId: 99999,
        rating: 5,
        comment: "Test",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Order not found");
    }
  });

  it("should throw error when creating duplicate rating for same order", async () => {
    try {
      await createRating({
        orderId: testOrderId,
        rating: 4,
        comment: "Another rating",
      });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Rating already exists");
    }
  });

  it("should retrieve ratings by order ID", async () => {
    const result = await getRatingsByOrderId(testOrderId);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].orderId).toBe(testOrderId);
    expect(result[0].rating).toBe(5);
  });

  it("should return empty array for order with no ratings", async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const nsu2 = `TEST-NO-RATING-${Date.now()}`;
    
    await db.insert(orders).values({
      orderNSU: nsu2,
      handle: "eradoxis",
      customerName: "Test Customer 2",
      customerEmail: "test2@example.com",
      customerPhone: "11999999998",
      customerAddress: "Test Address 2",
      status: "pending",
      totalAmount: 5000,
      paymentMethod: "credit_card",
      webhookData: "{}",
    });

    const orders_result = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNSU, nsu2))
      .limit(1);

    if (orders_result.length > 0) {
      const noRatings = await getRatingsByOrderId(orders_result[0].id);
      expect(Array.isArray(noRatings)).toBe(true);
      expect(noRatings.length).toBe(0);

      await db.delete(orders).where(eq(orders.id, orders_result[0].id));
    }
  });
});
