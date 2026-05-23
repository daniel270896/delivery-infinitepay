import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as db from "./db";
import { InsertProduct, InsertOrder, InsertProductRating } from "../drizzle/schema";

describe("Product Ratings", () => {
  let productId: number;
  let orderId: number;

  beforeAll(async () => {
    // Create a test product
    const productResult = await db.createProduct({
      name: "Test Product",
      description: "A test product for ratings",
      price: 1000, // R$ 10.00
      category: "test",
      active: 1,
    } as InsertProduct);

    // Get the created product
    const products = await db.getProducts();
    productId = products[products.length - 1].id;

    // Create a test order
    const orderResult = await db.createOrder({
      orderNSU: `TEST-${Date.now()}`,
      handle: "test",
      customerName: "Test Customer",
      customerEmail: "test@example.com",
      customerPhone: "+5511999999999",
      customerAddress: "Test Address",
      totalAmount: 1000,
      status: "delivered",
    } as InsertOrder);

    // Get the created order
    const orders = await db.getAllOrders();
    orderId = orders[orders.length - 1].id;
  });

  it("should create a product rating", async () => {
    const result = await db.createProductRating({
      productId,
      orderId,
      rating: 5,
      comment: "Excellent product!",
    } as InsertProductRating);

    expect(result).toBeDefined();
  });

  it("should prevent duplicate product ratings for the same product in the same order", async () => {
    try {
      await db.createProductRating({
        productId,
        orderId,
        rating: 4,
        comment: "Good product",
      } as InsertProductRating);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("already exists");
    }
  });

  it("should get product ratings by product ID", async () => {
    const ratings = await db.getProductRatingsByProductId(productId);
    expect(ratings).toBeDefined();
    expect(ratings.length).toBeGreaterThan(0);
    expect(ratings[0].productId).toBe(productId);
  });

  it("should get product ratings by order ID", async () => {
    const ratings = await db.getProductRatingsByOrderId(orderId);
    expect(ratings).toBeDefined();
    expect(ratings.length).toBeGreaterThan(0);
    expect(ratings[0].orderId).toBe(orderId);
  });

  it("should calculate average product rating", async () => {
    const average = await db.getAverageProductRating(productId);
    expect(average).toBeDefined();
    expect(average).toBe(5); // We only have one 5-star rating
  });

  it("should throw error when creating rating for non-existent product", async () => {
    try {
      await db.createProductRating({
        productId: 99999,
        orderId,
        rating: 5,
        comment: "Test",
      } as InsertProductRating);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Product not found");
    }
  });

  it("should throw error when creating rating for non-existent order", async () => {
    try {
      await db.createProductRating({
        productId,
        orderId: 99999,
        rating: 5,
        comment: "Test",
      } as InsertProductRating);
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.message).toContain("Order not found");
    }
  });
});
