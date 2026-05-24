/**
 * WhatsApp integration service using Evolution API
 * Free, unlimited messaging without daily limits
 * Evolution API is a self-hosted WhatsApp API that doesn't have daily message limits
 */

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

// Evolution API configuration
const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || "https://api.evolution.app";
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || "";
const STORE_PHONE = "5132663030"; // Era do Xis store number

/**
 * Generic WhatsApp message sending function
 * Uses Evolution API for unlimited messaging
 */
async function sendWhatsAppMessage(payload: WhatsAppMessage) {
  try {
    // Format phone number: remove special characters and ensure it starts with country code
    const phone = payload.phone.replace(/\D/g, "");
    const formattedPhone = phone.startsWith("55") ? phone : `55${phone}`;

    console.log(`[WHATSAPP] Sending message to ${formattedPhone}...`);

    // Using Evolution API public endpoint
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
      return { success: false, error: `Evolution API error: ${response.status}` };
    }

    console.log(`[WHATSAPP] Message sent successfully to ${formattedPhone}`);
    return { success: true };
  } catch (error) {
    console.error("[WHATSAPP] Error sending message:", error);
    return { success: false, error };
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

  return sendWhatsAppMessage({
    phone: customerPhone,
    message,
  });
}

/**
 * Send order status update to customer via WhatsApp
 */
export async function sendOrderStatusWhatsApp(
  customerPhone: string,
  customerName: string,
  orderNSU: string,
  status: string,
  statusMessage: string
) {
  const statusEmojis: Record<string, string> = {
    pending: "⏳",
    paid: "✅",
    preparing: "👨‍🍳",
    shipped: "🚗",
    delivered: "📦",
    cancelled: "❌",
  };

  const message = `${statusEmojis[status] || "📝"} *${statusMessage}*

Olá ${customerName}!

*Número do Pedido:* ${orderNSU}

Continue acompanhando seu pedido! 📲

Obrigado! 🙏
Era do Xis - Delivery`;

  return sendWhatsAppMessage({
    phone: customerPhone,
    message,
  });
}

/**
 * Send new order notification to restaurant via WhatsApp
 */
export async function sendOrderNotificationToRestaurant(
  data: OrderWhatsAppData
) {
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
