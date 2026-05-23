import { describe, it, expect, beforeAll } from "vitest";
import { sendOrderConfirmationEmail, sendPaymentConfirmationEmail, OrderEmailData } from "./email";

describe("Email Service", () => {
  const testEmailData: OrderEmailData = {
    orderNSU: "TEST-2024-001",
    customerName: "João Silva",
    customerEmail: "joao@example.com",
    items: [
      { name: "Hambúrguer", quantity: 2, price: 2500 },
      { name: "Refrigerante", quantity: 2, price: 800 },
    ],
    total: 6600,
    deliveryAddress: "Rua das Flores, 123 - São Paulo, SP",
    estimatedDeliveryTime: "30 minutos",
  };

  it("should attempt to send order confirmation email", async () => {
    // Note: Without RESEND_API_KEY, this will fail gracefully
    const result = await sendOrderConfirmationEmail(testEmailData);
    expect(result).toBeDefined();
    // If no API key, it should return success: false
    if (!process.env.RESEND_API_KEY) {
      expect(result.success).toBe(false);
    }
  });

  it("should attempt to send payment confirmation email", async () => {
    // Note: Without RESEND_API_KEY, this will fail gracefully
    const result = await sendPaymentConfirmationEmail(testEmailData);
    expect(result).toBeDefined();
    // If no API key, it should return success: false
    if (!process.env.RESEND_API_KEY) {
      expect(result.success).toBe(false);
    }
  });

  it("should handle missing API key gracefully", async () => {
    // Temporarily clear the API key
    const originalKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    const result = await sendOrderConfirmationEmail(testEmailData);
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();

    // Restore the API key
    if (originalKey) {
      process.env.RESEND_API_KEY = originalKey;
    }
  });
});
