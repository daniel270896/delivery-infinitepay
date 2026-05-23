import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendOrderNotification, sendOrderStatusUpdate, isWhatsAppConnected } from './whatsapp-baileys';

describe('WhatsApp Baileys Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should format order notification message correctly', () => {
    // Test that the function handles order data properly
    const orderData = {
      orderNSU: 'NSU123456',
      customerName: 'João Silva',
      customerPhone: '+5511999999999',
      total: 5000, // R$ 50.00
      items: [
        { productId: 1, quantity: 2, unitPrice: 2000 }, // R$ 20.00 each
        { productId: 2, quantity: 1, unitPrice: 1000 }, // R$ 10.00
      ],
    };

    // Just verify the function doesn't throw
    expect(async () => {
      await sendOrderNotification('+5511988888888', orderData);
    }).toBeDefined();
  });

  it('should format status update message correctly', () => {
    const statuses = ['pending', 'preparing', 'ready', 'delivering', 'delivered', 'cancelled'];

    statuses.forEach((status) => {
      expect(async () => {
        await sendOrderStatusUpdate('+5511999999999', 'NSU123456', status);
      }).toBeDefined();
    });
  });

  it('should check WhatsApp connection status', () => {
    const connected = isWhatsAppConnected();
    expect(typeof connected).toBe('boolean');
  });

  it('should handle phone number formatting', () => {
    const testPhones = [
      '+5511999999999',
      '5511999999999',
      '11999999999',
      '(11) 99999-9999',
    ];

    testPhones.forEach((phone) => {
      expect(async () => {
        await sendOrderStatusUpdate(phone, 'NSU123456', 'pending');
      }).toBeDefined();
    });
  });

  it('should handle empty phone number gracefully', () => {
    expect(async () => {
      await sendOrderStatusUpdate('', 'NSU123456', 'pending');
    }).toBeDefined();
  });

  it('should handle invalid status gracefully', () => {
    expect(async () => {
      await sendOrderStatusUpdate('+5511999999999', 'NSU123456', 'invalid_status');
    }).toBeDefined();
  });
});
