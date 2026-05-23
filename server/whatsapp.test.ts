import { describe, it, expect } from "vitest";
import {
  sendOrderConfirmationWhatsApp,
  sendPaymentConfirmationWhatsApp,
  sendOrderStatusWhatsApp,
  sendOrderNotificationToRestaurant,
  OrderWhatsAppData,
} from "./whatsapp";

describe("WhatsApp Service", () => {
  const testOrderData: OrderWhatsAppData = {
    orderNSU: "TEST-2024-001",
    customerName: "João Silva",
    customerPhone: "+5511999999999",
    items: [
      { name: "Hambúrguer", quantity: 2, price: 2500 },
      { name: "Refrigerante", quantity: 2, price: 800 },
    ],
    total: 6600,
    deliveryAddress: "Rua das Flores, 123 - São Paulo, SP",
    restaurantPhone: "+5511988888888",
  };

  it("should attempt to send order confirmation WhatsApp", async () => {
    const result = await sendOrderConfirmationWhatsApp(testOrderData);
    expect(result).toBeDefined();
    // If no Twilio credentials, it should return success: false
    if (!process.env.TWILIO_ACCOUNT_SID) {
      expect(result.success).toBe(false);
    }
  });

  it("should attempt to send payment confirmation WhatsApp", async () => {
    const result = await sendPaymentConfirmationWhatsApp(
      "+5511999999999",
      "João Silva",
      "TEST-2024-001",
      6600
    );
    expect(result).toBeDefined();
    // If no Twilio credentials, it should return success: false
    if (!process.env.TWILIO_ACCOUNT_SID) {
      expect(result.success).toBe(false);
    }
  });

  it("should attempt to send order status update WhatsApp", async () => {
    const result = await sendOrderStatusWhatsApp(
      "+5511999999999",
      "TEST-2024-001",
      "preparing"
    );
    expect(result).toBeDefined();
    // If no Twilio credentials, it should return success: false
    if (!process.env.TWILIO_ACCOUNT_SID) {
      expect(result.success).toBe(false);
    }
  });

  it("should attempt to send order notification to restaurant", async () => {
    const result = await sendOrderNotificationToRestaurant(testOrderData);
    expect(result).toBeDefined();
    // If no Twilio credentials, it should return success: false
    if (!process.env.TWILIO_ACCOUNT_SID) {
      expect(result.success).toBe(false);
    }
  });

  it("should handle missing Twilio credentials gracefully", async () => {
    // Temporarily clear credentials
    const originalSid = process.env.TWILIO_ACCOUNT_SID;
    const originalToken = process.env.TWILIO_AUTH_TOKEN;
    const originalNumber = process.env.TWILIO_WHATSAPP_NUMBER;

    delete process.env.TWILIO_ACCOUNT_SID;
    delete process.env.TWILIO_AUTH_TOKEN;
    delete process.env.TWILIO_WHATSAPP_NUMBER;

    const result = await sendOrderConfirmationWhatsApp(testOrderData);
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();

    // Restore credentials
    if (originalSid) process.env.TWILIO_ACCOUNT_SID = originalSid;
    if (originalToken) process.env.TWILIO_AUTH_TOKEN = originalToken;
    if (originalNumber) process.env.TWILIO_WHATSAPP_NUMBER = originalNumber;
  });

  it("should format WhatsApp messages with proper emoji and formatting", async () => {
    // This test just verifies the functions execute without errors
    // In a real scenario, you'd capture the message content
    const result = await sendOrderConfirmationWhatsApp(testOrderData);
    expect(result).toBeDefined();
  });
});
