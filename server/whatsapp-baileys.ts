import { makeWASocket, useMultiFileAuthState, DisconnectReason, WAMessage } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import fs from 'fs';
import path from 'path';

let sock: any = null;
let isConnected = false;

interface WhatsAppMessage {
  phone: string;
  message: string;
}

/**
 * Initialize WhatsApp connection using Baileys
 */
export async function initializeWhatsApp() {
  try {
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
        console.log('[WHATSAPP] QR Code generated. Scan with your phone to connect.');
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
 * Send order notification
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
 * Send order status update to customer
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
