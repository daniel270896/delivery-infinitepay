/**
 * Email service for sending notifications
 * Uses Resend API (built-in Manus service)
 */

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
}

export interface OrderEmailData {
  orderNSU: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  deliveryAddress: string;
  estimatedDeliveryTime: string;
}

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@eradoxis.com";

/**
 * Generic email sending function
 * Uses Resend API for reliable email delivery
 */
async function sendEmail(payload: EmailPayload) {
  try {
    if (!RESEND_API_KEY) {
      console.warn("[EMAIL] RESEND_API_KEY not configured, email not sent");
      return { success: false, error: "RESEND_API_KEY not configured" };
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Resend API error: ${error.message}`);
    }

    const data = await response.json();
    console.log(`[EMAIL] Email sent successfully to ${payload.to}`);
    return { success: true, messageId: data.id };
  } catch (error) {
    console.error("[EMAIL] Error sending email:", error);
    return { success: false, error };
  }
}

/**
 * Send order confirmation email to customer
 */
export async function sendOrderConfirmationEmail(data: OrderEmailData) {
  const itemsHtml = data.items
    .map(
      (item) =>
        `<tr>
      <td>${item.name}</td>
      <td>${item.quantity}</td>
      <td>R$ ${(item.price / 100).toFixed(2)}</td>
    </tr>`
    )
    .join("");

  const html = `
    <h1>Pedido Confirmado! 🎉</h1>
    <p>Olá ${data.customerName},</p>
    <p>Seu pedido foi confirmado com sucesso!</p>
    
    <h2>Detalhes do Pedido</h2>
    <p><strong>Número do Pedido:</strong> ${data.orderNSU}</p>
    <p><strong>Endereço de Entrega:</strong> ${data.deliveryAddress}</p>
    <p><strong>Tempo Estimado:</strong> ${data.estimatedDeliveryTime}</p>
    
    <h2>Itens</h2>
    <table border="1" cellpadding="10">
      <tr>
        <th>Produto</th>
        <th>Quantidade</th>
        <th>Preço</th>
      </tr>
      ${itemsHtml}
    </table>
    
    <h2>Total: R$ ${(data.total / 100).toFixed(2)}</h2>
    
    <p>Obrigado por sua compra! 🙏</p>
    <p>Era do Xis - Delivery</p>
  `;

  return sendEmail({
    to: data.customerEmail,
    subject: `Pedido Confirmado - ${data.orderNSU}`,
    html,
  });
}

/**
 * Send payment confirmation email to customer
 */
export async function sendPaymentConfirmationEmail(data: OrderEmailData) {
  const html = `
    <h1>Pagamento Recebido! ✅</h1>
    <p>Olá ${data.customerName},</p>
    <p>Seu pagamento foi processado com sucesso!</p>
    
    <h2>Detalhes do Pedido</h2>
    <p><strong>Número do Pedido:</strong> ${data.orderNSU}</p>
    <p><strong>Valor Total:</strong> R$ ${(data.total / 100).toFixed(2)}</p>
    
    <p>Seu pedido está sendo preparado e será entregue em breve!</p>
    <p>Obrigado! 🙏</p>
  `;

  return sendEmail({
    to: data.customerEmail,
    subject: `Pagamento Confirmado - ${data.orderNSU}`,
    html,
  });
}
