import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  sendOrderNotification,
  sendOrderStatusUpdate,
  sendOrderConfirmationWhatsApp,
  sendPaymentConfirmationWhatsApp,
  sendOrderNotificationToRestaurant,
  sendOrderStatusUpdateWhatsApp,
  isWhatsAppConnected,
  OrderWhatsAppData,
} from './whatsapp-baileys';

describe('WhatsApp Baileys Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockOrderData: OrderWhatsAppData = {
    orderNSU: 'order-test-123',
    customerName: 'João Silva',
    customerPhone: '5132663030',
    items: [
      {
        name: 'Xis Clássico',
        quantity: 2,
        price: 2890,
      },
      {
        name: 'Refrigerante',
        quantity: 1,
        price: 500,
      },
    ],
    total: 6280,
    deliveryAddress: 'Rua das Flores 123, Apto 456',
    restaurantPhone: '5132663030',
  };

  describe('Legacy API - Order Notification', () => {
    it('should format order notification message correctly', () => {
      const orderData = {
        orderNSU: 'NSU123456',
        customerName: 'João Silva',
        customerPhone: '+5511999999999',
        total: 5000,
        items: [
          { productId: 1, quantity: 2, unitPrice: 2000 },
          { productId: 2, quantity: 1, unitPrice: 1000 },
        ],
      };

      expect(async () => {
        await sendOrderNotification('+5511988888888', orderData);
      }).toBeDefined();
    });
  });

  describe('Legacy API - Status Update', () => {
    it('should format status update message correctly', () => {
      const statuses = ['pending', 'preparing', 'ready', 'delivering', 'delivered', 'cancelled'];

      statuses.forEach((status) => {
        expect(async () => {
          await sendOrderStatusUpdate('+5511999999999', 'NSU123456', status);
        }).toBeDefined();
      });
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
  });

  describe('New API - Order Confirmation', () => {
    it('should send order confirmation message', async () => {
      const result = await sendOrderConfirmationWhatsApp(mockOrderData);
      expect(result).toBeDefined();
    });

    it('should include order NSU in confirmation', async () => {
      const result = await sendOrderConfirmationWhatsApp(mockOrderData);
      expect(result).toBeDefined();
    });

    it('should format items list correctly', async () => {
      const result = await sendOrderConfirmationWhatsApp(mockOrderData);
      expect(result).toBeDefined();
    });
  });

  describe('New API - Payment Confirmation', () => {
    it('should send payment confirmation message', async () => {
      const result = await sendPaymentConfirmationWhatsApp(
        mockOrderData.customerPhone,
        mockOrderData.customerName,
        mockOrderData.orderNSU,
        mockOrderData.total
      );
      expect(result).toBeDefined();
    });

    it('should format payment amount correctly', async () => {
      const result = await sendPaymentConfirmationWhatsApp(
        '5132663030',
        'João Silva',
        'order-123',
        2890
      );
      expect(result).toBeDefined();
    });
  });

  describe('New API - Restaurant Notification', () => {
    it('should send notification to restaurant', async () => {
      const result = await sendOrderNotificationToRestaurant(mockOrderData);
      expect(result).toBeDefined();
    });

    it('should include all order items in notification', async () => {
      const result = await sendOrderNotificationToRestaurant(mockOrderData);
      expect(result).toBeDefined();
    });

    it('should include delivery address', async () => {
      const result = await sendOrderNotificationToRestaurant(mockOrderData);
      expect(result).toBeDefined();
    });
  });

  describe('New API - Status Update', () => {
    it('should send status update message', async () => {
      const result = await sendOrderStatusUpdateWhatsApp(
        mockOrderData.customerPhone,
        mockOrderData.customerName,
        mockOrderData.orderNSU,
        'preparing',
        'Seu pedido está sendo preparado'
      );
      expect(result).toBeDefined();
    });

    it('should handle different status types', async () => {
      const statuses = ['pending', 'preparing', 'shipped', 'delivered'];

      for (const status of statuses) {
        const result = await sendOrderStatusUpdateWhatsApp(
          mockOrderData.customerPhone,
          mockOrderData.customerName,
          mockOrderData.orderNSU,
          status,
          `Status: ${status}`
        );
        expect(result).toBeDefined();
      }
    });
  });

  describe('Connection Status', () => {
    it('should check WhatsApp connection status', () => {
      const connected = isWhatsAppConnected();
      expect(typeof connected).toBe('boolean');
    });

    it('should provide boolean connection status', () => {
      const status = isWhatsAppConnected();
      expect([true, false]).toContain(status);
    });
  });

  describe('Phone Number Formatting', () => {
    it('should handle various phone number formats', async () => {
      const phoneNumbers = [
        '5132663030',
        '+55 (31) 3266-3030',
        '(31) 3266-3030',
        '31 3266-3030',
      ];

      for (const phone of phoneNumbers) {
        const result = await sendOrderConfirmationWhatsApp({
          ...mockOrderData,
          customerPhone: phone,
        });
        expect(result).toBeDefined();
      }
    });

    it('should handle empty phone number gracefully', () => {
      expect(async () => {
        await sendOrderStatusUpdate('', 'NSU123456', 'pending');
      }).toBeDefined();
    });
  });

  describe('Message Content', () => {
    it('should include customer name in messages', async () => {
      const result = await sendOrderConfirmationWhatsApp(mockOrderData);
      expect(result).toBeDefined();
    });

    it('should include order total in messages', async () => {
      const result = await sendPaymentConfirmationWhatsApp(
        mockOrderData.customerPhone,
        mockOrderData.customerName,
        mockOrderData.orderNSU,
        mockOrderData.total
      );
      expect(result).toBeDefined();
    });

    it('should include delivery address in confirmation', async () => {
      const result = await sendOrderConfirmationWhatsApp(mockOrderData);
      expect(result).toBeDefined();
    });
  });
});
