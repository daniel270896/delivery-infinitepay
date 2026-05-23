/**
 * WhatsApp integration service using Twilio
 * Sends automated messages to customers and restaurant
 */

export interface WhatsAppMessage {
  to: string;
  body: string;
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

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
const TWILIO_WHATSAPP_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER || "";

/**
 * Generic WhatsApp message sending function
 * Uses Twilio API for real message delivery
 */
async function sendWhatsAppMessage(payload: WhatsAppMessage) {
  try {
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_NUMBER) {
      console.warn("[WHATSAPP] Twilio credentials not configured");
      console.log(`[WHATSAPP] Would send to: ${payload.to}`);
      console.log(`[WHATSAPP] Message: ${payload.body}`);
      return { success: false, error: "Twilio credentials not configured" };
    }

    const auth = Buffer.from(
      `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`
    ).toString("base64");

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          From: `whatsapp:${TWILIO_WHATSAPP_NUMBER}`,
          To: `whatsapp:${payload.to}`,
          Body: payload.body,
        }).toString(),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error(`[WHATSAPP] Twilio API error: ${error.message}`);
      return { success: false, error: `Twilio API error: ${error.message}` };
    }

    const data = await response.json();
    console.log(`[WHATSAPP] Message sent successfully to ${payload.to}`);
    return { success: true, messageSid: data.sid };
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
    .map((item) => `• ${item.name} (x${item.quantity})`)
    .join("\n");

  const message = `
🍔 *Pedido Confirmado - Era do Xis*

Olá ${data.customerName}! 👋

Seu pedido foi confirmado com sucesso!

📋 *Número do Pedido:* #${data.orderNSU}

🛒 *Itens:*
${itemsList}

💰 *Total:* R$ ${(data.total / 100).toFixed(2)}

📍 *Endereço de Entrega:*
${data.deliveryAddress}

⏱️ *Tempo Estimado:* 30 minutos

Você receberá atualizações em tempo real! 📲

Obrigado por escolher a Era do Xis! 🙏
`.trim();

  return sendWhatsAppMessage({
    to: data.customerPhone,
    body: message,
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
  const message = `
✅ *Pagamento Confirmado*

Olá ${customerName}! 👋

Seu pagamento foi processado com sucesso!

💳 *Valor:* R$ ${(amount / 100).toFixed(2)}
📋 *Pedido:* #${orderNSU}

Seu pedido está sendo preparado! 👨‍🍳

Você receberá uma notificação assim que sair para entrega! 🚗

Obrigado! 🙏
`.trim();

  return sendWhatsAppMessage({
    to: customerPhone,
    body: message,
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
  message: string
) {
  const statusEmojis: Record<string, string> = {
    pending: "⏳",
    paid: "✅",
    em_preparo: "👨‍🍳",
    enviado: "🚗",
    entregue: "📦",
    cancelado: "❌",
  };

  const whatsappMessage = `
${statusEmojis[status] || "📝"} *${message}*

Olá ${customerName}! 👋

📋 *Pedido:* #${orderNSU}

${message}

Continue acompanhando seu pedido! 📲

Obrigado! 🙏
`.trim();

  return sendWhatsAppMessage({
    to: customerPhone,
    body: whatsappMessage,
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

  const message = `
🔔 *NOVO PEDIDO*

📋 *Número:* #${data.orderNSU}

👤 *Cliente:* ${data.customerName}
📞 *Telefone:* ${data.customerPhone}

🛒 *Itens:*
${itemsList}

💰 *Total:* R$ ${(data.total / 100).toFixed(2)}

📍 *Endereço:*
${data.deliveryAddress}

⏱️ *Recebido em:* ${new Date().toLocaleTimeString("pt-BR")}

Comece a preparar! 👨‍🍳
`.trim();

  return sendWhatsAppMessage({
    to: data.restaurantPhone,
    body: message,
  });
}
