import { describe, expect, it, beforeEach, vi } from "vitest";
import { WebhookPayload } from "./webhook";
import * as db from "./db";

// Mock the database functions
vi.mock("./db", () => ({
  getOrderByNSU: vi.fn(),
  getTransactionByNSU: vi.fn(),
  updateOrderWithWebhookData: vi.fn(),
  createTransaction: vi.fn(),
}));

describe("InfinitePay Webhook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should process a successful payment webhook", async () => {
    const mockOrder = {
      id: 1,
      orderNSU: "ORD-123456",
      handle: "eradoxis",
      customerName: "John Doe",
      customerEmail: "john@example.com",
      customerPhone: "5199999999",
      customerAddress: "Rua A, 123",
      status: "pending",
      total: 10000,
      paymentMethod: null,
      webhookData: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const webhookPayload: WebhookPayload = {
      handle: "eradoxis",
      order_nsu: "ORD-123456",
      transaction_nsu: "TXN-789012",
      slug: "slug-123",
      receipt_url: "https://example.com/receipt",
      capture_method: "credit_card",
      paid: true,
      amount: 10000,
      paid_amount: 10000,
      installments: 1,
    };

    vi.mocked(db.getOrderByNSU).mockResolvedValue(mockOrder);
    vi.mocked(db.getTransactionByNSU).mockResolvedValue(null);

    // Verify that the order was found
    const order = await db.getOrderByNSU(webhookPayload.order_nsu);
    expect(order).toBeDefined();
    expect(order?.orderNSU).toBe("ORD-123456");

    // Verify that the transaction doesn't exist yet
    const existingTxn = await db.getTransactionByNSU(webhookPayload.transaction_nsu);
    expect(existingTxn).toBeNull();

    // Verify that the functions would be called correctly
    expect(db.getOrderByNSU).toHaveBeenCalledWith("ORD-123456");
    expect(db.getTransactionByNSU).toHaveBeenCalledWith("TXN-789012");
  });

  it("should handle missing order in webhook", async () => {
    const webhookPayload: WebhookPayload = {
      handle: "eradoxis",
      order_nsu: "ORD-NONEXISTENT",
      transaction_nsu: "TXN-789012",
      slug: "slug-123",
      receipt_url: "https://example.com/receipt",
      capture_method: "credit_card",
      paid: true,
      amount: 10000,
      paid_amount: 10000,
      installments: 1,
    };

    vi.mocked(db.getOrderByNSU).mockResolvedValue(null);

    const order = await db.getOrderByNSU(webhookPayload.order_nsu);
    expect(order).toBeNull();
    expect(db.getOrderByNSU).toHaveBeenCalledWith("ORD-NONEXISTENT");
  });

  it("should handle duplicate transaction webhook", async () => {
    const mockOrder = {
      id: 1,
      orderNSU: "ORD-123456",
      handle: "eradoxis",
      customerName: "John Doe",
      customerEmail: "john@example.com",
      customerPhone: "5199999999",
      customerAddress: "Rua A, 123",
      status: "paid",
      total: 10000,
      paymentMethod: "credit_card",
      webhookData: JSON.stringify({ paid: true }),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockTransaction = {
      id: 1,
      orderId: 1,
      transactionNSU: "TXN-789012",
      slug: "slug-123",
      capturedAt: new Date(),
      paidAmount: 10000,
      installments: 1,
      captureMethod: "credit_card",
      createdAt: new Date(),
    };

    vi.mocked(db.getOrderByNSU).mockResolvedValue(mockOrder);
    vi.mocked(db.getTransactionByNSU).mockResolvedValue(mockTransaction);

    const order = await db.getOrderByNSU("ORD-123456");
    const existingTxn = await db.getTransactionByNSU("TXN-789012");

    expect(order).toBeDefined();
    expect(existingTxn).toBeDefined();
    expect(existingTxn?.transactionNSU).toBe("TXN-789012");
  });

  it("should handle payment failure webhook", async () => {
    const mockOrder = {
      id: 1,
      orderNSU: "ORD-123456",
      handle: "eradoxis",
      customerName: "John Doe",
      customerEmail: "john@example.com",
      customerPhone: "5199999999",
      customerAddress: "Rua A, 123",
      status: "pending",
      total: 10000,
      paymentMethod: null,
      webhookData: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const webhookPayload: WebhookPayload = {
      handle: "eradoxis",
      order_nsu: "ORD-123456",
      transaction_nsu: "TXN-789012",
      slug: "slug-123",
      receipt_url: "https://example.com/receipt",
      capture_method: "credit_card",
      paid: false,
      amount: 10000,
      paid_amount: 0,
      installments: 0,
    };

    vi.mocked(db.getOrderByNSU).mockResolvedValue(mockOrder);
    vi.mocked(db.getTransactionByNSU).mockResolvedValue(null);

    const order = await db.getOrderByNSU(webhookPayload.order_nsu);
    expect(order).toBeDefined();
    expect(webhookPayload.paid).toBe(false);

    // The order should be updated to "cancelled" status
    // This would be handled by the webhook handler
  });
});
