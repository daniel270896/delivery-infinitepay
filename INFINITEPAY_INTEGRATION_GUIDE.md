# Guia de Integração InfinitePay - Era do Xis

## Status da Integração

✅ **Backend pronto para receber as credenciais da InfinitePay**

O projeto Manus WebDev foi configurado com:
- Rota REST `/api/checkout` para criar cobranças
- Webhook `/api/webhook/infinitepay` para receber confirmações
- Schema do banco com campos de pagamento
- Helpers de banco de dados para atualizar status

---

## Próximas Ações

### 1️⃣ Dev Jim fornece as coordenadas da InfinitePay

Quando o dev Jim devolver os dados de acesso, você vai receber:

- **URL da API de Checkout**: endpoint exato para criar cobranças
- **Chave de API**: token/credencial de autenticação
- **Exemplo de Request**: JSON com os campos obrigatórios
- **Exemplo de Webhook**: JSON que será enviado quando o pagamento mudar de status
- **Método de Assinatura**: como validar a integridade do webhook (HMAC-SHA256, etc.)

### 2️⃣ Você preenche as variáveis de ambiente

Para completar a integração com a InfinitePay, preciso configurar as credenciais de pagamento no backend.

Assim que o dev da InfinitePay (JIM) fornecer os dados de acesso, você vai preencher as seguintes variáveis de ambiente:

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `INFINITEPAY_API_URL` | URL base da API de Checkout InfinitePay | `https://api.checkout.infinitepay.io/checkout` |
| `INFINITEPAY_API_KEY` | Chave de API / token de autenticação | `sk_live_abc123xyz...` |
| `INFINITEPAY_WEBHOOK_SECRET` | Segredo para validar assinatura (HMAC) dos webhooks | `whsec_abc123xyz...` |

**Nota:** Essas credenciais serão usadas **apenas no servidor** (Express/tRPC) para:
- Criar cobranças via `POST /api/checkout`
- Validar e processar notificações em `POST /api/webhook/infinitepay`

### 3️⃣ Eu ajusto o código com os dados reais

Você me passa o JSON de exemplo do dev Jim (request + webhook), e eu vou:

1. ✅ Ajustar a especificação da rota `/api/checkout` pro formato real
2. ✅ Ajustar a lógica do webhook pro payload real
3. ✅ Validar a assinatura HMAC conforme o método da InfinitePay
4. ✅ Dar o passo a passo de testes (criar pedido → checkout → webhook → pago)

---

## Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `INFINITEPAY_SPEC.md` | Especificação técnica completa (rota, webhook, segurança) |
| `server/checkout.ts` | Rota REST `/api/checkout` |
| `server/webhook.ts` | Webhook `/api/webhook/infinitepay` com validação HMAC |
| `server/db.ts` | Helpers para atualizar campos de pagamento |
| `drizzle/schema.ts` | Schema com campos: `payment_provider`, `payment_reference`, `payment_status` |
| `drizzle/0004_fresh_sprite.sql` | Migração SQL (já aplicada) |

---

## Fluxo Completo (Visão Geral)

```
1. Cliente monta pedido no site
   ↓
2. Cliente clica "Finalizar Pedido"
   ↓
3. Frontend chama POST /api/checkout com { orderId }
   ↓
4. Backend cria cobrança na InfinitePay e retorna { checkout_url }
   ↓
5. Frontend redireciona: window.location.href = checkout_url
   ↓
6. Cliente paga no checkout seguro da InfinitePay
   ↓
7. InfinitePay chama POST /api/webhook/infinitepay
   ↓
8. Backend atualiza status do pedido para "paid"
   ↓
9. Cliente vê confirmação de pagamento
```

---

## Como Proceder

### Passo 1: Aguardar dados do dev Jim

Quando o dev Jim fornecer as coordenadas, você vai receber algo como:

```json
{
  "api_endpoint": "https://api.checkout.infinitepay.io/checkout",
  "auth_method": "Bearer token",
  "request_example": {
    "amount": 12300,
    "description": "Pedido Era do Xis #123",
    "reference_id": 123,
    "customer": {
      "name": "João Silva",
      "email": "joao@example.com",
      "phone": "+5551999999999"
    }
  },
  "response_example": {
    "checkout_url": "https://checkout.infinitepay.io/...",
    "charge_id": "ch_abc123xyz"
  },
  "webhook_example": {
    "event": "payment.approved",
    "data": {
      "reference_id": 123,
      "status": "approved",
      "amount": 12300,
      "payment_id": "pay_abc123xyz"
    }
  },
  "webhook_signature": "X-Infinitepay-Signature header with HMAC-SHA256"
}
```

### Passo 2: Você me passa os dados

Cole o JSON aqui ou descreva:
- URL exata da API
- Campos obrigatórios no request
- Estrutura do webhook
- Método de assinatura

### Passo 3: Eu ajusto o código

Vou:
1. Atualizar `server/checkout.ts` com os campos reais
2. Atualizar `server/webhook.ts` com o payload real
3. Testar a validação de assinatura
4. Dar um checklist de testes

---

## Segurança

✅ **Credenciais nunca são expostas no frontend**
- `INFINITEPAY_API_KEY` só é usado no servidor
- Webhook valida assinatura HMAC
- Todos os dados sensíveis são logados apenas em desenvolvimento

---

## Suporte

Se tiver dúvidas sobre:
- A estrutura do código
- Como testar o fluxo
- Como configurar as variáveis de ambiente

Me manda uma mensagem que eu ajudo! 🚀

---

**Documento preparado por:** Manus AI  
**Data:** 2026-05-23  
**Status:** Aguardando coordenadas do dev Jim
