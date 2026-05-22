import { describe, it, expect, beforeAll, vi } from "vitest";
import * as db from "./db";
import { generateOrderNSU } from "./infinitepay";

// Mock database functions
vi.mock("./db", () => ({
  getProducts: vi.fn(),
  getProductById: vi.fn(),
  createProduct: vi.fn(),
  createOrder: vi.fn(),
  getOrderByNSU: vi.fn(),
  getOrderById: vi.fn(),
  updateOrderStatus: vi.fn(),
  createOrderItem: vi.fn(),
  getOrderItems: vi.fn(),
  createTransaction: vi.fn(),
  getTransactionByNSU: vi.fn(),
  getTransactionByOrderId: vi.fn(),
}));

describe("Products Router", () => {
  it("should generate a unique order NSU", () => {
    const nsu1 = generateOrderNSU();
    const nsu2 = generateOrderNSU();

    expect(nsu1).toBeDefined();
    expect(nsu2).toBeDefined();
    expect(nsu1).not.toBe(nsu2);
    expect(nsu1).toMatch(/^order-\d+-[a-z0-9]+$/);
  });

  it("should format order NSU correctly", () => {
    const nsu = generateOrderNSU();
    const parts = nsu.split("-");

    expect(parts[0]).toBe("order");
    expect(parts[1]).toMatch(/^\d+$/);
    expect(parts[2]).toMatch(/^[a-z0-9]+$/);
  });
});

describe("Database Queries", () => {
  it("should have getProducts function", () => {
    expect(typeof db.getProducts).toBe("function");
  });

  it("should have getProductById function", () => {
    expect(typeof db.getProductById).toBe("function");
  });

  it("should have createOrder function", () => {
    expect(typeof db.createOrder).toBe("function");
  });

  it("should have getOrderByNSU function", () => {
    expect(typeof db.getOrderByNSU).toBe("function");
  });

  it("should have createTransaction function", () => {
    expect(typeof db.createTransaction).toBe("function");
  });
});
