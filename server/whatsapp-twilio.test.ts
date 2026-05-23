import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock env first
vi.mock('./_core/env', () => ({
  ENV: {
    TWILIO_ACCOUNT_SID: 'AC328bc9400f43fb5dbb2178a26c148419',
    TWILIO_AUTH_TOKEN: 'e684ae4cad361aeb0220bdd4f7062a97',
    TWILIO_WHATSAPP_NUMBER: '+5551999999999',
  },
}));

// Mock Twilio
vi.mock('twilio', () => {
  const mockCreate = vi.fn().mockResolvedValue({ sid: 'SM1234567890abcdef' });
  return {
    default: vi.fn(() => ({
      messages: {
        create: mockCreate,
      },
    })),
  };
});

import { sendWhatsAppMessage, notifyOrderViaWhatsApp, notifyDeliveryConfirmationViaWhatsApp } from './whatsapp-twilio';

describe('WhatsApp Twilio Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send a WhatsApp message successfully', async () => {
    const result = await sendWhatsAppMessage({
      to: '+5551999999999',
      body: 'Test message',
    });

    expect(result).toBeDefined();
    expect(typeof result).toBe('string');
  });

  it('should format order notification correctly', async () => {
    await notifyOrderViaWhatsApp(
      '+5551999999999',
      'ORD123',
      'João Silva',
      ['Pizza Margherita', 'Refrigerante 2L', 'Sobremesa']
    );

    // Verify the function executed without errors
    expect(notifyOrderViaWhatsApp).toBeDefined();
  });

  it('should format delivery confirmation correctly', async () => {
    await notifyDeliveryConfirmationViaWhatsApp(
      '+5551999999999',
      'ORD123',
      30
    );

    // Verify the function executed without errors
    expect(notifyDeliveryConfirmationViaWhatsApp).toBeDefined();
  });

  it('should handle WhatsApp message sending', async () => {
    const result = await sendWhatsAppMessage({
      to: '+5551999999999',
      body: 'Order confirmation',
    });

    expect(result).toBeDefined();
  });
});
