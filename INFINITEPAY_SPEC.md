# Especificação Técnica: Integração InfinitePay

## Visão Geral

Este documento descreve a integração da API de Checkout InfinitePay no backend Manus WebDev (Node.js + Express + tRPC + PostgreSQL). O fluxo permite que clientes criem pedidos, iniciem pagamentos e recebam confirmações via webhook.

---

## 1. Rota de Criação de Checkout

### Endpoint

```
POST /api/checkout
```

### Request

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "orderId": 123
}
```

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `orderId` | number | ✅ | ID do pedido no banco de dados |

### Fluxo Esperado

1. **Validação do Pedido**
   - Buscar o pedido no PostgreSQL pelo `orderId`
   - Validar se o pedido existe
   - Validar se o pedido ainda não está pago ou cancelado
   - Retornar erro 400 se inválido

2. **Preparação do Payload**
   - Montar os dados para a API de Checkout InfinitePay:
     - `amount`: valor total do pedido em **centavos**
     - `description`: `Pedido Era do Xis #<orderId>`
     - `reference_id`: `orderId` (para voltar no webhook)
     - Demais campos obrigatórios conforme documentação InfinitePay

3. **Chamada à API InfinitePay**
   - Usar credenciais via variáveis de ambiente:
     - `INFINITEPAY_API_URL` (endpoint da API)
     - `INFINITEPAY_API_KEY` (token de autenticação)
   - Método: `POST`
   - Headers: `Authorization: Bearer <INFINITEPAY_API_KEY>`
   - Body: JSON com os dados preparados

4. **Atualização do Pedido**
   - Salvar no pedido:
     - `payment_provider = 'infinitepay'`
     - `payment_reference` = ID/charge_id retornado pela InfinitePay
     - `payment_status = 'pending'`
   - Atualizar `updatedAt` timestamp

5. **Resposta para o Frontend**
   - Retornar status 200 com:

```json
{
  "checkout_url": "https://checkout.infinitepay.io/...",
  "orderId": 123,
  "payment_reference": "charge_abc123xyz"
}
```

### Possíveis Respostas de Erro

| Status | Erro | Descrição |
|--------|------|-----------|
| 400 | `"Pedido não encontrado"` | `orderId` inválido ou não existe |
| 400 | `"Pedido já foi pago"` | Status do pedido é `paid` |
| 400 | `"Pedido foi cancelado"` | Status do pedido é `cancelled` |
| 500 | `"Erro ao chamar API InfinitePay"` | Falha na comunicação com InfinitePay |
| 500 | `"Servidor não configurado"` | Variáveis de ambiente não definidas |

---

## 2. Webhook de Confirmação de Pagamento

### Endpoint

```
POST /api/webhook/infinitepay
```

### Request

**Headers:**
```
Content-Type: application/json
X-Infinitepay-Signature: <HMAC-SHA256> (se aplicável)
```

**Body (JSON):**
```json
{
  "event": "payment.approved",
  "data": {
    "reference_id": 123,
    "status": "approved",
    "amount": 12300,
    "payment_id": "pay_abc123xyz"
  }
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `event` | string | Tipo de evento (ex: `payment.approved`, `payment.failed`, `payment.pending`) |
| `data.reference_id` | number | ID do pedido (enviado como `reference_id` na criação do checkout) |
| `data.status` | string | Status do pagamento (`approved`, `failed`, `pending`, etc.) |
| `data.amount` | number | Valor pago em centavos |
| `data.payment_id` | string | ID único da transação na InfinitePay |

### Fluxo Esperado

1. **Validação de Assinatura (se aplicável)**
   - Se `INFINITEPAY_WEBHOOK_SECRET` estiver configurado:
     - Validar HMAC-SHA256 do header `X-Infinitepay-Signature`
     - Rejeitar com status 401 se inválido

2. **Extração de Dados**
   - Extrair `reference_id` (orderId) e `status` do payload
   - Validar se ambos existem

3. **Busca do Pedido**
   - Buscar o pedido no banco usando `reference_id`
   - Se não encontrar, retornar 404

4. **Atualização do Pedido**
   - Atualizar campos:
     - `payment_status = data.status` (approved, failed, pending, etc.)
     - `payment_reference = data.payment_id`
   - Se `status === 'approved'`:
     - Marcar o pedido como `status = 'paid'` ou `status = 'preparing'`
   - Se `status === 'failed'`:
     - Marcar o pedido como `status = 'cancelled'`
   - Atualizar `updatedAt` timestamp

5. **Resposta Rápida**
   - Responder imediatamente com status 200:

```json
{
  "received": true
}
```

### Notas Importantes

- **Idempotência**: Se o webhook for recebido múltiplas vezes com o mesmo `payment_id`, não duplicar a transação
- **Velocidade**: Responder com 200 em menos de 2 segundos
- **Logging**: Registrar todos os webhooks recebidos para auditoria

---

## 3. Variáveis de Ambiente

Configure as seguintes variáveis no Manus (nunca exponha no frontend):

```bash
# API da InfinitePay
INFINITEPAY_API_URL=https://api.checkout.infinitepay.io/checkout
INFINITEPAY_API_KEY=sk_live_xxxxxxxxxxxxx

# Webhook (opcional, se InfinitePay usar assinatura)
INFINITEPAY_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

---

## 4. Alterações no Schema (Drizzle)

Adicionar os seguintes campos à tabela `orders`:

```typescript
export const orders = mysqlTable("orders", {
  // ... campos existentes ...
  
  payment_provider: varchar("payment_provider", { length: 50 }), // "infinitepay"
  payment_reference: varchar("payment_reference", { length: 100 }), // ID da cobrança na InfinitePay
  payment_status: varchar("payment_status", { length: 50 }), // "pending", "approved", "failed", etc.
  
  // ... resto dos campos ...
});
```

---

## 5. Fluxo Completo (Cliente)

```
1. Cliente adiciona itens ao carrinho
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

## 6. Tratamento de Erros

| Cenário | Ação |
|---------|------|
| Pedido não encontrado | Retornar 404 com mensagem clara |
| Pedido já pago | Retornar 400 com aviso |
| Falha na API InfinitePay | Retornar 500 e logar erro |
| Webhook com signature inválida | Retornar 401 |
| Webhook sem `reference_id` | Retornar 400 |

---

## 7. Segurança

- ✅ Usar HTTPS em produção
- ✅ Validar assinatura de webhook (HMAC-SHA256)
- ✅ Nunca expor `INFINITEPAY_API_KEY` no frontend
- ✅ Validar `reference_id` antes de atualizar pedido
- ✅ Implementar rate limiting no webhook
- ✅ Logar todas as transações para auditoria

---

## 8. Próximos Passos

Quando o dev Jim fornecer as coordenadas reais da InfinitePay:

1. Confirmar URL exata da API: `INFINITEPAY_API_URL`
2. Confirmar estrutura do payload de request
3. Confirmar estrutura do payload de webhook
4. Confirmar método de autenticação (Bearer token, API Key, etc.)
5. Confirmar se usa HMAC-SHA256 para validação de webhook
6. Testar fluxo completo em sandbox da InfinitePay
7. Deploy em produção

---

**Documento preparado por:** Manus AI  
**Data:** 2026-05-23  
**Status:** Pronto para implementação
