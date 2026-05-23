import twilio from 'twilio';
import type { MessageInstance } from 'twilio/lib/rest/api/v2010/account/message';
import { ENV } from './_core/env';

const env = ENV;

const client = env.twilioAccountSid && env.twilioAuthToken 
  ? twilio(env.twilioAccountSid, env.twilioAuthToken)
  : null;

export interface WhatsAppMessage {
  to: string;
  body: string;
}

/**
 * Send a WhatsApp message via Twilio
 */
export async function sendWhatsAppMessage(message: WhatsAppMessage): Promise<string> {
  try {
    if (!client) {
      console.warn('Twilio client not configured, skipping WhatsApp message');
      return 'skipped';
    }

    if (!env.twilioWhatsappNumber) {
      console.warn('TWILIO_WHATSAPP_NUMBER not configured, skipping WhatsApp message');
      return 'skipped';
    }

    const result = await client!.messages.create({
      from: `whatsapp:${env.twilioWhatsappNumber}`,
      to: `whatsapp:${message.to}`,
      body: message.body,
    });

    console.log(`WhatsApp message sent: ${result.sid}`);
    return result.sid as string;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    throw error;
  }
}

/**
 * Send order notification via WhatsApp
 */
export async function notifyOrderViaWhatsApp(
  restaurantNumber: string,
  orderId: string,
  customerName: string,
  items: string[]
): Promise<void> {
  if (!env.twilioWhatsappNumber) {
    console.warn('Twilio WhatsApp not configured');
    return;
  }
  const itemsList = items.join('\n• ');
  const message = `🍕 *Novo Pedido!*\n\n*ID:* ${orderId}\n*Cliente:* ${customerName}\n\n*Itens:*\n• ${itemsList}`;

  await sendWhatsAppMessage({
    to: restaurantNumber,
    body: message,
  });
}

/**
 * Send delivery confirmation via WhatsApp
 */
export async function notifyDeliveryConfirmationViaWhatsApp(
  customerNumber: string,
  orderId: string,
  estimatedTime: number
): Promise<void> {
  if (!env.twilioWhatsappNumber) {
    console.warn('Twilio WhatsApp not configured');
    return;
  }
  const message = `✅ *Seu pedido foi confirmado!*\n\n*ID do Pedido:* ${orderId}\n*Tempo estimado:* ${estimatedTime} minutos\n\nObrigado por sua compra! 🙏`;

  await sendWhatsAppMessage({
    to: customerNumber,
    body: message,
  });
}
