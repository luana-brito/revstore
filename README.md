# REV Store

Sistema web completo de vendas da REV Store: loja virtual, checkout, pagamento (Mercado Pago), consulta de pedido por protocolo e painel administrativo.

## Stack

- **Next.js 14** (App Router)
- **React 18** + **TypeScript**
- **Tailwind CSS**
- **Prisma** + **PostgreSQL**
- **Mercado Pago** (PIX e cartão)
- **Zod** + **React Hook Form**
- **Radix UI** (componentes acessíveis)

## Estrutura do projeto

```
app/
  (store)/           # Loja pública (home, produtos, carrinho, checkout, consulta)
  admin/
    login/            # Login admin
    (protected)/     # Painel admin (dashboard, pedidos, produtos)
api/
  admin/              # APIs admin (login, logout, orders, products)
  order-by-protocol   # Consulta pública de pedido
  webhooks/mercadopago
components/
  ui/                 # Componentes base (Button, Input, Card, etc.)
  layout/             # Header, Footer
  admin/              # Sidebar, tabelas, formulários admin
context/              # CartContext (carrinho)
lib/                  # db, auth, utils, validações
repositories/         # Acesso a dados (orders, products, protocol)
services/             # Mercado Pago
actions/              # Server actions (criação de pedido, confirmação de pagamento)
types/                # Tipos e constantes (enums, labels, GC, tamanhos)
prisma/
  schema.prisma
  seed.ts
```

## Regras de negócio implementadas

1. **Protocolo único** no formato `REV-AAAA-NNNN` (ex: REV-2026-0001).
2. **Consulta pública** por protocolo em `/consultar-pedido`.
3. **Produtos por encomenda** (chapéu, moletom, blusa) vendidos apenas até 25/04; após essa data exibem “Vendas encerradas” e não permitem compra.
4. **Chaveiro** é pronta entrega com **controle de estoque**; apenas esse tipo consome estoque.
5. **Estoque** é baixado somente após pagamento aprovado (ação + webhook Mercado Pago).
6. **GC do cliente** e **tamanho por item** salvos no pedido.
7. **Integração Mercado Pago**: preferência de pagamento, PIX e cartão, vínculo ao pedido, webhook para atualizar status e baixar estoque.
8. **Blusa**: observação “Este modelo não é oversized” na página do produto.
9. **Aviso de retirada** (Igreja VEM) no checkout, confirmação e consulta de pedido.
10. **Status de pedido** e **status de pagamento** com labels em português; admin pode alterar status do pedido.

## Pré-requisitos

- Node.js 18+
- PostgreSQL
- Conta Mercado Pago (credenciais de produção ou teste)

## Instalação

1. Clone o repositório e instale as dependências:

```bash
cd revstore
npm install
```

2. Configure o banco e variáveis de ambiente:

```bash
cp .env.example .env
```

Edite `.env`:

- `DATABASE_URL`: URL de conexão PostgreSQL (ex: `postgresql://user:senha@localhost:5432/revstore`).
- `MERCADOPAGO_ACCESS_TOKEN`: access token do Mercado Pago.
- `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY`: chave pública (checkout).
- `MERCADOPAGO_WEBHOOK_URL`: URL base do app em produção (para o webhook, ex: `https://seusite.com`).
- `ADMIN_SESSION_SECRET`: opcional; usado se no futuro houver assinatura de sessão.

3. Gere o cliente Prisma e aplique o schema no banco:

```bash
npm run db:generate
npm run db:push
```

4. Rode o seed (admin + 4 produtos):

```bash
npm run db:seed
```

5. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse:

- Loja: **http://localhost:3000**
- Admin: **http://localhost:3000/admin** (login: `admin@revstore.com` / `admin123`)
- Consulta de pedido: **http://localhost:3000/consultar-pedido**

## Scripts

| Comando        | Descrição                    |
|----------------|------------------------------|
| `npm run dev`  | Servidor de desenvolvimento  |
| `npm run build`| Build de produção            |
| `npm run start`| Servidor de produção         |
| `npm run db:generate` | Gera cliente Prisma   |
| `npm run db:push`      | Aplica schema ao banco |
| `npm run db:seed`      | Executa seed              |
| `npm run db:studio`    | Abre Prisma Studio      |

## Deploy

1. Configure um banco PostgreSQL (ex: Vercel Postgres, Supabase, Railway).
2. Defina todas as variáveis de ambiente no painel da plataforma.
3. Em produção, defina `MERCADOPAGO_WEBHOOK_URL` com a URL pública do app (ex: `https://revstore.vercel.app`).
4. No painel do Mercado Pago, cadastre o webhook: `https://seusite.com/api/webhooks/mercadopago` para notificações de pagamento.
5. Build e start:

```bash
npm run build
npm run start
```

## Identidade visual

- Paleta: **laranja** (#E85D04), **preto**, **branco** e **neutros**.
- Layout minimalista, responsivo e focado em hierarquia e leitura.

## Licença

Uso interno REV Store.
