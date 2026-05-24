import { makeWASocket, useMultiFileAuthState, DisconnectReason, WAMessage } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import fs from 'fs';
import path from 'path';

let sock: any = null;
let isConnected = false;
let currentQRCode: string | null = null;
const MOCK_MODE = process.env.WHATSAPP_MOCK_MODE === 'true' || !process.env.WHATSAPP_AUTH_DIR;
const sentMessages: Array<{ phone: string; message: string; timestamp: Date }> = [];

export interface WhatsAppMessage {
  phone: string;
  message: string;
}

export interface OrderWhatsAppData {
  orderNSU: string;
  customerName: string;
  customerPhone: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  deliveryAddress: string;
  restaurantPhone: string;
}

/**
 * Initialize WhatsApp connection using Baileys
 */
export async function initializeWhatsApp() {
  try {
    if (MOCK_MODE) {
      console.log('[WHATSAPP] Running in MOCK MODE - messages will be logged but not sent');
      isConnected = true;
      return sock;
    }

    const authDir = path.join(process.cwd(), '.whatsapp_auth');
    if (!fs.existsSync(authDir)) {
      fs.mkdirSync(authDir, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(authDir);

    sock = makeWASocket({
      auth: state,
      printQRInTerminal: true,
      browser: ['Era do Xis', 'Safari', '1.0.0'],
    });

    sock.ev.on('connection.update', async (update: any) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        const qrString = qr.toString();
        currentQRCode = qrString;
        console.log('[WHATSAPP] QR Code generated. Scan with your phone to connect.');
        console.log('[WHATSAPP] Access QR Code at: /api/qr-code');
      }

      if (connection === 'close') {
        const shouldReconnect =
          (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log('[WHATSAPP] Connection closed. Reconnecting:', shouldReconnect);
        if (shouldReconnect) {
          await initializeWhatsApp();
        }
      } else if (connection === 'open') {
        console.log('[WHATSAPP] Connected successfully!');
        isConnected = true;
        currentQRCode = null; // Clear QR code after successful connection
      }
    });

    sock.ev.on('creds.update', saveCreds);

    return sock;
  } catch (error) {
    console.error('[WHATSAPP] Error initializing WhatsApp:', error);
    throw error;
  }
}

/**
 * Send a WhatsApp message
 */
export async function sendWhatsAppMessage(phone: string, message: string): Promise<boolean> {
  try {
    if (MOCK_MODE) {
      const formattedPhone = phone.replace(/\D/g, '');
      sentMessages.push({
        phone: formattedPhone,
        message,
        timestamp: new Date(),
      });
      console.log(`[WHATSAPP] [MOCK] Message logged to ${phone}`);
      console.log(`[WHATSAPP] [MOCK] Message: ${message}`);
      return true;
    }

    if (!sock || !isConnected) {
      console.warn('[WHATSAPP] WhatsApp not connected. Message not sent.');
      return false;
    }

    // Format phone number: remove special characters and ensure it starts with country code
    const formattedPhone = phone.replace(/\D/g, '');
    const jid = `${formattedPhone}@s.whatsapp.net`;

    await sock.sendMessage(jid, { text: message });
    console.log(`[WHATSAPP] Message sent to ${phone}`);
    return true;
  } catch (error) {
    console.error(`[WHATSAPP] Error sending message to ${phone}:`, error);
    return false;
  }
}

/**
 * Send order confirmation to customer via WhatsApp
 */
export async function sendOrderConfirmationWhatsApp(data: OrderWhatsAppData) {
  const itemsList = data.items
    .map((item) => `• ${item.name} (x${item.quantity}) - R$ ${(item.price / 100).toFixed(2)}`)
    .join('\n');

  const message = `🎉 *Pedido Confirmado!*

Olá ${data.customerName}!

Seu pedido foi confirmado com sucesso! ✅

*Número do Pedido:* ${data.orderNSU}

*Itens:*
${itemsList}

*Total:* R$ ${(data.total / 100).toFixed(2)}

*Endereço de Entrega:*
${data.deliveryAddress}

⏱️ Tempo estimado: 30 minutos

Obrigado por sua compra! 🙏
Era do Xis - Delivery`;

  return sendWhatsAppMessage(data.customerPhone, message);
}

/**
 * Send payment confirmation to customer via WhatsApp
 */
export async function sendPaymentConfirmationWhatsApp(
  customerPhone: string,
  customerName: string,
  orderNSU: string,
  amount: number
) {
  const message = `✅ *Pagamento Recebido!*

Olá ${customerName}!

Seu pagamento foi processado com sucesso! 💳

*Número do Pedido:* ${orderNSU}
*Valor Total:* R$ ${(amount / 100).toFixed(2)}

Seu pedido está sendo preparado e será entregue em breve! 🚗

Obrigado! 🙏
Era do Xis - Delivery`;

  return sendWhatsAppMessage(customerPhone, message);
}

/**
 * Send new order notification to restaurant via WhatsApp
 */
export async function sendOrderNotificationToRestaurant(
  data: OrderWhatsAppData
) {
  const itemsList = data.items
    .map((item) => `• ${item.name} (x${item.quantity})`)
    .join('\n');

  const message = `🔔 *NOVO PEDIDO!*

*Número:* ${data.orderNSU}

*Cliente:* ${data.customerName}
*Telefone:* ${data.customerPhone}

*Itens:*
${itemsList}

*Total:* R$ ${(data.total / 100).toFixed(2)}

*Endereço de Entrega:*
${data.deliveryAddress}

Preparar pedido! 👨‍🍳`;

  return sendWhatsAppMessage(data.restaurantPhone, message);
}

/**
 * Send order notification (legacy function)
 */
export async function sendOrderNotification(
  restaurantPhone: string,
  orderData: {
    orderNSU: string;
    customerName: string;
    customerPhone: string;
    total: number;
    items: Array<{ productId: number; quantity: number; unitPrice: number }>;
  }
): Promise<boolean> {
  try {
    const itemsList = orderData.items
      .map((item) => `- Produto #${item.productId} x${item.quantity} (R$ ${(item.unitPrice / 100).toFixed(2)})`)
      .join('\n');

    const message = `🍔 *Novo Pedido!*

NSU: ${orderData.orderNSU}
Cliente: ${orderData.customerName}
Telefone: ${orderData.customerPhone}

*Itens:*
${itemsList}

*Total:* R$ ${(orderData.total / 100).toFixed(2)}

Confirme o recebimento! ✅`;

    return await sendWhatsAppMessage(restaurantPhone, message);
  } catch (error) {
    console.error('[WHATSAPP] Error sending order notification:', error);
    return false;
  }
}

/**
 * Send order status update to customer via WhatsApp
 */
export async function sendOrderStatusUpdateWhatsApp(
  customerPhone: string,
  customerName: string,
  orderNSU: string,
  status: string,
  statusMessage: string
) {
  const statusEmojis: Record<string, string> = {
    pending: '⏳',
    paid: '✅',
    preparing: '👨‍🍳',
    shipped: '🚗',
    delivered: '📦',
    cancelled: '❌',
  };

  const message = `${statusEmojis[status] || '📝'} *${statusMessage}*

Olá ${customerName}!

*Número do Pedido:* ${orderNSU}

Continue acompanhando seu pedido! 📲

Obrigado! 🙏
Era do Xis - Delivery`;

  return sendWhatsAppMessage(customerPhone, message);
}

/**
 * Send order status update to customer (legacy function)
 */
export async function sendOrderStatusUpdate(
  customerPhone: string,
  orderNSU: string,
  status: string
): Promise<boolean> {
  try {
    const statusMessages: Record<string, string> = {
      pending: '⏳ Seu pedido foi recebido e está sendo preparado!',
      preparing: '👨‍🍳 Seu pedido está sendo preparado na cozinha!',
      ready: '✅ Seu pedido está pronto para entrega!',
      delivering: '🚗 Seu pedido saiu para entrega!',
      delivered: '🎉 Seu pedido foi entregue! Obrigado pela compra!',
      cancelled: '❌ Seu pedido foi cancelado.',
    };

    const message = `*Pedido #${orderNSU}*\n\n${statusMessages[status] || 'Status do pedido atualizado.'}`;

    return await sendWhatsAppMessage(customerPhone, message);
  } catch (error) {
    console.error('[WHATSAPP] Error sending status update:', error);
    return false;
  }
}

/**
 * Check if WhatsApp is connected
 */
export function isWhatsAppConnected(): boolean {
  return isConnected && sock !== null;
}

/**
 * Get WhatsApp socket instance
 */
export function getWhatsAppSocket() {
  return sock;
}

/**
 * Get current QR Code
 */
export function getQRCode(): string | null {
  return currentQRCode;
}

/**
 * Get sent messages (for testing/mock mode)
 */
export function getSentMessages() {
  return sentMessages;
}

/**
 * Clear sent messages
 */
export function clearSentMessages() {
  sentMessages.length = 0;
}
