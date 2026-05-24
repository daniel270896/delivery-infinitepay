/**
 * WhatsApp service using Evolution API
 * Free, unlimited messaging without daily limits
 * 
 * Evolution API is a self-hosted WhatsApp API that doesn't have daily message limits
 * This implementation uses the public Evolution API instance
 */

export interface WhatsAppMessage {
  phone: string;
  message: string;
}

export interface OrderWhatsAppData {
  customerPhone: string;
  customerName: string;
  orderNSU: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  deliveryAddress: string;
  storePhone: string;
}

// Evolution API configuration
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || "https://api.evolution.app";
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || "";
const STORE_PHONE = "5132663030"; // Era do Xis store number

/**
 * Send WhatsApp message via Evolution API
 * Uses the public Evolution API instance
 */
async function sendWhatsAppMessage(payload: WhatsAppMessage): Promise<boolean> {
  try {
    // Format phone number: remove special characters and ensure it starts with country code
    const phone = payload.phone.replace(/\D/g, "");
    const formattedPhone = phone.startsWith("55") ? phone : `55${phone}`;

    console.log(`[WHATSAPP] Sending message to ${formattedPhone}...`);

    // Using Evolution API public endpoint
    // This is a simplified approach - in production you'd want to self-host or use their API
    const response = await fetch(`${EVOLUTION_API_URL}/message/sendText`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(EVOLUTION_API_KEY && { Authorization: `Bearer ${EVOLUTION_API_KEY}` }),
      },
      body: JSON.stringify({
        number: formattedPhone,
        text: payload.message,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      console.error(
        `[WHATSAPP] Evolution API error: ${response.status} - ${JSON.stringify(error)}`
      );
      return false;
    }

    console.log(`[WHATSAPP] Message sent successfully to ${formattedPhone}`);
    return true;
  } catch (error) {
    console.error("[WHATSAPP] Error sending WhatsApp message:", error);
    return false;
  }
}

/**
 * Send order confirmation to customer via WhatsApp
 */
export async function sendOrderConfirmationWhatsApp(data: OrderWhatsAppData) {
  const itemsList = data.items
    .map((item) => `• ${item.name} (x${item.quantity}) - R$ ${(item.price / 100).toFixed(2)}`)
    .join("\n");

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

  return sendWhatsAppMessage({
    phone: data.customerPhone,
    message,
  });
}

/**
 * Send payment confirmation to customer via WhatsApp
 */
export async function sendPaymentConfirmationWhatsApp(data: OrderWhatsAppData) {
  const message = `✅ *Pagamento Recebido!*

Olá ${data.customerName}!

Seu pagamento foi processado com sucesso! 💳

*Número do Pedido:* ${data.orderNSU}
*Valor Total:* R$ ${(data.total / 100).toFixed(2)}

Seu pedido está sendo preparado e será entregue em breve! 🚗

Obrigado! 🙏
Era do Xis - Delivery`;

  return sendWhatsAppMessage({
    phone: data.customerPhone,
    message,
  });
}

/**
 * Send order notification to store via WhatsApp
 */
export async function sendOrderNotificationToStore(data: OrderWhatsAppData) {
  const itemsList = data.items
    .map((item) => `• ${item.name} (x${item.quantity})`)
    .join("\n");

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

  return sendWhatsAppMessage({
    phone: STORE_PHONE,
    message,
  });
}

/**
 * Send order status update to customer via WhatsApp
 */
export async function sendOrderStatusUpdateWhatsApp(
  customerPhone: string,
  customerName: string,
  orderNSU: string,
  status: string
) {
  const statusMessages: Record<string, string> = {
    pending: "⏳ Seu pedido está na fila de preparo",
    preparing: "👨‍🍳 Seu pedido está sendo preparado",
    ready: "✅ Seu pedido está pronto para entrega",
    delivering: "🚗 Seu pedido está a caminho",
    delivered: "🎉 Seu pedido foi entregue com sucesso!",
    cancelled: "❌ Seu pedido foi cancelado",
  };

  const statusMessage = statusMessages[status] || `Status atualizado: ${status}`;

  const message = `${statusMessage}

*Número do Pedido:* ${orderNSU}

Era do Xis - Delivery`;

  return sendWhatsAppMessage({
    phone: customerPhone,
    message,
  });
}
