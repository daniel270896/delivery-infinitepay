# 🎯 Prioridades - Delivery Eradoxis com InfinitePay

## 📊 Visão Geral
Este documento organiza todas as tarefas necessárias para completar o sistema de delivery em **3 níveis de prioridade**: Alta, Média e Baixa.

---

## 🔴 ALTA PRIORIDADE (Crítico para funcionamento)

### 1. Corrigir Discrepância de Valores (Catálogo vs Carrinho)
**Status:** ⚠️ BLOQUEANTE  
**Descrição:** Valores aparecem diferentes no catálogo e no carrinho. O banco de dados armazena preços em **centavos** (ex: 2890 = R$ 28,90), mas o frontend pode estar exibindo incorretamente.

**Tarefas:**
- [ ] Auditar todos os valores no banco de dados (verificar se estão em centavos)
- [ ] Verificar formatação de exibição no Home.tsx (deve dividir por 100 e formatar com 2 casas decimais)
- [ ] Verificar formatação no Checkout.tsx
- [ ] Verificar formatação no carrinho (Drawer)
- [ ] Testar com produto real: adicionar ao carrinho e verificar se o valor é idêntico
- [ ] Criar teste automatizado para validar formatação de preços

**Impacto:** Sem isso, cliente vê preço errado e não confia no sistema.

---

### 2. Inserir Produtos Reais do Cardápio
**Status:** ⏳ PENDENTE  
**Descrição:** Atualmente existem apenas 9 produtos teste. Precisa inserir todos os produtos reais com fotos.

**Tarefas:**
- [ ] Listar todos os produtos reais do cardápio (nome, descrição, preço, categoria, foto)
- [ ] Criar script para inserir produtos em batch no banco (ou fazer via admin)
- [ ] Fazer upload de todas as fotos via `manus-upload-file --webdev` e salvar URLs
- [ ] Validar que todos os produtos aparecem no catálogo da Home
- [ ] Testar filtro por categoria com produtos reais
- [ ] Testar busca de produtos

**Impacto:** Sem produtos reais, o site não pode ir para produção.

---

### 3. Verificar Fluxo Completo de Checkout com InfinitePay
**Status:** ⏳ PENDENTE  
**Descrição:** Testar se o checkout está funcionando corretamente: criar pedido, gerar link, redirecionar, receber webhook, atualizar status.

**Tarefas:**
- [ ] Testar com produto real (não o teste de R$ 1,00)
- [ ] Verificar se o link de pagamento é gerado corretamente
- [ ] Testar redirecionamento para InfinitePay
- [ ] Simular pagamento (ou usar ambiente de teste da InfinitePay)
- [ ] Verificar se webhook é recebido e pedido é marcado como "paid"
- [ ] Verificar se cliente recebe email de confirmação
- [ ] Verificar se página de confirmação mostra dados corretos
- [ ] Testar com diferentes métodos de pagamento (PIX, crédito)

**Impacto:** Sem checkout funcionando, não há receita.

---

### 4. Verificar Integração WhatsApp (Notificações de Pedido)
**Status:** ⏳ PENDENTE  
**Descrição:** Quando um pedido é criado, o cliente deve receber mensagem no WhatsApp com status de preparo, entrega e finalização.

**Tarefas:**
- [ ] Verificar se Twilio está configurado corretamente (Account SID, Auth Token, Phone Number ID)
- [ ] Testar envio de mensagem ao criar pedido
- [ ] Testar atualização de status (em preparo → enviado → entregue)
- [ ] Verificar se cliente recebe mensagens com informações corretas
- [ ] Testar cancelamento de pedido (enviar notificação)
- [ ] Criar templates de mensagens (português, claro e profissional)
- [ ] Testar com número real

**Impacto:** Cliente não consegue acompanhar pedido sem WhatsApp.

---

## 🟡 MÉDIA PRIORIDADE (Importante, mas não bloqueia)

### 5. Criar Sistema de Gerenciamento de Usuários Admin
**Status:** ⏳ PENDENTE  
**Descrição:** Admin principal pode criar novos usuários admin, mas usuários secundários não podem criar outros.

**Tarefas:**
- [ ] Criar tela de "Gerenciar Usuários" no AdminDashboard
- [ ] Implementar API `admin.createUser` (apenas admin principal)
- [ ] Implementar API `admin.listUsers` (apenas admin)
- [ ] Implementar API `admin.deleteUser` (apenas admin principal)
- [ ] Implementar API `admin.updateUserRole` (apenas admin principal)
- [ ] Adicionar validação: usuário secundário não pode criar/deletar outros
- [ ] Testar fluxo completo: criar usuário → login → verificar permissões
- [ ] Criar testes automatizados

**Impacto:** Permite escalabilidade do time de atendimento.

---

### 6. Criar Aba PDV (Ponto de Venda) no Admin
**Status:** ⏳ PENDENTE  
**Descrição:** Interface para criar pedidos de balcão (sem cliente online). Admin pode selecionar produtos, adicionar ao carrinho, finalizar venda.

**Tarefas:**
- [ ] Criar página `/admin/pdv` com layout de PDV
- [ ] Implementar grid de produtos com busca/filtro
- [ ] Criar carrinho PDV (lado direito da tela)
- [ ] Implementar adicionar/remover itens
- [ ] Implementar desconto/cupom
- [ ] Criar botão "Finalizar Venda" (cria pedido com status "paid")
- [ ] Implementar múltiplas formas de pagamento (dinheiro, débito, crédito)
- [ ] Testar fluxo completo

**Impacto:** Permite vendas de balcão além de delivery.

---

### 7. Refinamento Visual e Animações
**Status:** ⏳ PENDENTE  
**Descrição:** Melhorar aparência, adicionar transições suaves, efeitos visuais.

**Tarefas:**
- [ ] Revisar cores e contraste em todas as páginas
- [ ] Adicionar transições ao abrir/fechar modais
- [ ] Adicionar animações ao adicionar item ao carrinho
- [ ] Melhorar feedback visual de botões (hover, active, disabled)
- [ ] Adicionar skeleton loading para produtos
- [ ] Revisar espaçamento e alinhamento (Tailwind)
- [ ] Testar em mobile, tablet e desktop
- [ ] Otimizar performance (lazy loading, code splitting)

**Impacto:** Melhora experiência do usuário e confiança.

---

## 🟢 BAIXA PRIORIDADE (Nice to have)

### 8. Implementar Sistema de Cupons/Descontos
**Status:** ⏳ PENDENTE  
**Descrição:** Admin pode criar cupons com código, desconto (% ou fixo), data de validade.

**Tarefas:**
- [ ] Criar tabela de cupons no banco
- [ ] Criar API `coupons.create`, `coupons.validate`, `coupons.list`
- [ ] Implementar validação de cupom no carrinho
- [ ] Testar aplicação de desconto
- [ ] Criar interface no admin para gerenciar cupons

**Impacto:** Permite promoções e marketing.

---

### 9. Implementar Relatórios e Dashboards
**Status:** ⏳ PENDENTE  
**Descrição:** Dashboard com gráficos de vendas, pedidos, receita, produtos mais vendidos.

**Tarefas:**
- [ ] Criar página `/admin/reports`
- [ ] Implementar gráfico de vendas por dia/semana/mês
- [ ] Implementar gráfico de produtos mais vendidos
- [ ] Implementar filtro por período
- [ ] Implementar exportação de relatório (PDF/CSV)
- [ ] Testar com dados reais

**Impacto:** Ajuda na análise de negócio.

---

### 10. Integração com Plataformas de Delivery (iFood, 99Food)
**Status:** ⏳ PENDENTE  
**Descrição:** Receber pedidos de plataformas externas e gerenciar no PDV.

**Tarefas:**
- [ ] Pesquisar APIs de iFood e 99Food
- [ ] Implementar autenticação com plataformas
- [ ] Criar webhook para receber pedidos
- [ ] Sincronizar pedidos no PDV
- [ ] Testar fluxo completo

**Impacto:** Aumenta volume de vendas.

---

## 📋 Checklist de Testes Finais

Antes de publicar em produção:

- [ ] Testar fluxo completo: Home → Catálogo → Carrinho → Checkout → Confirmação
- [ ] Testar em mobile (iPhone, Android)
- [ ] Testar em tablet
- [ ] Testar em desktop (Chrome, Firefox, Safari)
- [ ] Testar com diferentes velocidades de internet (3G, 4G, WiFi)
- [ ] Testar com números reais (clientes reais)
- [ ] Verificar SEO (meta tags, sitemap)
- [ ] Verificar segurança (HTTPS, validação de entrada, SQL injection)
- [ ] Verificar performance (Lighthouse score > 80)
- [ ] Backup do banco de dados

---

## 🚀 Roadmap Sugerido

**Semana 1:** Corrigir valores + Inserir produtos reais + Verificar checkout  
**Semana 2:** Verificar WhatsApp + Criar PDV  
**Semana 3:** Gerenciamento de usuários + Refinamento visual  
**Semana 4:** Testes finais + Publicação em produção

---

## 📞 Contato para Dúvidas

Qualquer dúvida sobre prioridades ou escopo, entre em contato com o time.

**Última atualização:** 24 de maio de 2026  
**Versão:** 1.0
