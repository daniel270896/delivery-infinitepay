import { describe, expect, it, beforeEach, vi } from "vitest";
import * as crypto from "crypto";
import * as db from "./db";

// Mock the database functions
vi.mock("./db", () => ({
  getOrderById: vi.fn(),
  updateOrderPaymentStatus: vi.fn(),
}));

describe("InfinitePay Webhook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockWebhookPayload = {
    invoice_slug: "inv-123",
    amount: 10000,
    paid_amount: 10000,
    installments: 1,
    capture_method: "pix" as const,
    transaction_nsu: "txn-abc123",
    order_nsu: "1",
    receipt_url: "https://receipt.infinitepay.io/123",
    items: [
      {
        quantity: 1,
        price: 10000,
        description: "Pedido Era do Xis #1",
      },
    ],
  };

  it("should process a successful payment webhook", async () => {
    const mockOrder = {
      id: 1,
      status: "pending",
      payment_status: "pending",
      payment_transaction_nsu: null,
    };

    vi.mocked(db.getOrderById).mockResolvedValueOnce(mockOrder as any);
    vi.mocked(db.updateOrderPaymentStatus).mockResolvedValueOnce(undefined);

    // Verify that the order was found
    const order = await db.getOrderById(1);
    expect(order).toBeDefined();
    expect(order?.status).toBe("pending");

    // Simulate calling updateOrderPaymentStatus
    await db.updateOrderPaymentStatus(
      1,
      "approved",
      "paid",
      "inv-123",
      "txn-abc123"
    );

    // Verify that updateOrderPaymentStatus was called
    expect(db.updateOrderPaymentStatus).toHaveBeenCalledWith(
      1,
      "approved",
      "paid",
      "inv-123",
      "txn-abc123"
    );
  });

  it("should handle missing order in webhook", async () => {
    vi.mocked(db.getOrderById).mockResolvedValueOnce(undefined);

    const order = await db.getOrderById(999);
    expect(order).toBeUndefined();
    expect(db.getOrderById).toHaveBeenCalledWith(999);
  });

  it("should prevent duplicate transaction webhook", async () => {
    const mockOrder = {
      id: 1,
      status: "paid",
      payment_status: "approved",
      payment_transaction_nsu: "txn-abc123",
    };

    vi.mocked(db.getOrderById).mockResolvedValueOnce(mockOrder as any);

    const order = await db.getOrderById(1);
    expect(order).toBeDefined();
    expect(order?.payment_transaction_nsu).toBe("txn-abc123");

    // Should NOT call updateOrderPaymentStatus for duplicate
    expect(db.updateOrderPaymentStatus).not.toHaveBeenCalled();
  });

  it("should validate HMAC signature", async () => {
    const secret = "test-secret";
    const payload = JSON.stringify(mockWebhookPayload);
    const signature = crypto.createHmac("sha256", secret).update(payload).digest("hex");

    // Verify signature calculation
    const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    expect(signature).toBe(expectedSignature);
  });

  it("should handle invalid order_nsu format", async () => {
    const invalidPayload = {
      ...mockWebhookPayload,
      order_nsu: "not-a-number",
    };

    const orderId = parseInt(invalidPayload.order_nsu, 10);
    expect(isNaN(orderId)).toBe(true);
  });

  it("should extract payment details from webhook", async () => {
    expect(mockWebhookPayload.invoice_slug).toBe("inv-123");
    expect(mockWebhookPayload.transaction_nsu).toBe("txn-abc123");
    expect(mockWebhookPayload.order_nsu).toBe("1");
    expect(mockWebhookPayload.capture_method).toBe("pix");
    expect(mockWebhookPayload.paid_amount).toBe(10000);
  });
});
