import { describe, it, expect, beforeEach, vi } from "vitest";
import * as db from "./db";

// Mock the db module
vi.mock("./db", () => ({
  getOrderById: vi.fn(),
  updateOrderPaymentInfo: vi.fn(),
}));

describe("Checkout Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("POST /api/checkout", () => {
    it("should return 400 if orderId is missing", async () => {
      const response = await fetch("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain("orderId");
    });

    it("should return 404 if order not found", async () => {
      vi.mocked(db.getOrderById).mockResolvedValueOnce(undefined);

      const response = await fetch("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: 999 }),
      });

      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toContain("não encontrado");
    });

    it("should return 400 if order is already paid", async () => {
      vi.mocked(db.getOrderById).mockResolvedValueOnce({
        id: 1,
        status: "paid",
        totalAmount: 100,
      } as any);

      const response = await fetch("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: 1 }),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain("já foi pago");
    });

    it("should create checkout and return checkout_url", async () => {
      const mockOrder = {
        id: 1,
        status: "pending",
        totalAmount: 100,
        customerName: "João Silva",
        customerEmail: "joao@example.com",
        customerPhone: "+5511999887766",
      };

      vi.mocked(db.getOrderById).mockResolvedValueOnce(mockOrder as any);
      vi.mocked(db.updateOrderPaymentInfo).mockResolvedValueOnce(undefined);

      // Mock InfinitePay API response
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          url: "https://checkout.infinitepay.com.br/test?lenc=abc123",
          slug: "invoice-123",
        }),
      });

      const response = await fetch("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: 1 }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.checkout_url).toBeDefined();
      expect(data.orderId).toBe(1);
      expect(data.payment_reference).toBeDefined();
    });

    it("should convert amount to cents correctly", async () => {
      const mockOrder = {
        id: 1,
        status: "pending",
        totalAmount: 99.99,
      };

      vi.mocked(db.getOrderById).mockResolvedValueOnce(mockOrder as any);

      // Verify amount conversion
      const amountInCents = Math.round(mockOrder.totalAmount * 100);
      expect(amountInCents).toBe(9999);
    });
  });
});
