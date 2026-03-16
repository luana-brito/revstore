# O que configurar por fora — REV Store

Checklist do que você precisa fazer **fora do código** para o sistema funcionar.

---

## 1. Banco de dados PostgreSQL

Você precisa de um banco PostgreSQL acessível.

**Opções comuns:**

| Opção | Como obter |
|-------|------------|
| **Local** | Instale [PostgreSQL](https://www.postgresql.org/download/) e crie um banco (ex: `revstore`). |
| **Supabase** | [supabase.com](https://supabase.com) → novo projeto → em *Settings > Database* copie a *Connection string* (URI). |
| **Neon** | [neon.tech](https://neon.tech) → criar projeto → copiar a URL de conexão. |
| **Vercel Postgres** | No painel da Vercel, em *Storage* criar um Postgres e usar a variável `POSTGRES_URL`. |
| **Railway** | [railway.app](https://railway.app) → New > Database > PostgreSQL → copiar `DATABASE_URL`. |

**Formato da URL:**
```env
DATABASE_URL="postgresql://USUARIO:SENHA@HOST:5432/NOME_DO_BANCO?schema=public"
```

Depois de ter a URL, coloque no arquivo `.env` (veja seção 4).

---

## 2. Conta e credenciais do Mercado Pago

1. Acesse [mercadopago.com.br/developers](https://www.mercadopago.com.br/developers).
2. Entre com sua conta (ou crie uma).
3. Crie uma **aplicação** em *Suas integrações*.
4. Vá em **Credenciais**:
   - **Credenciais de teste**: para desenvolver sem cobrar de verdade (PIX e cartão de teste).
   - **Credenciais de produção**: quando for colocar no ar de verdade.
5. Copie:
   - **Access Token** (credencial secreta).
   - **Chave pública (Public Key)**.

No `.env` você vai usar:
- `MERCADOPAGO_ACCESS_TOKEN` = Access Token.
- `NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY` = Chave pública.

**Teste:**  
No painel do Mercado Pago há usuários e cartões de teste para simular pagamentos.

---

## 3. Webhook do Mercado Pago (só em produção)

O webhook avisa seu servidor quando um pagamento é aprovado/rejeitado e permite atualizar status e estoque automaticamente.

**Só é necessário quando o site estiver em um domínio público** (ex: `https://revstore.vercel.app`).

1. No [Mercado Pago Developers](https://www.mercadopago.com.br/developers) → sua aplicação → **Webhooks**.
2. Adicione uma notificação:
   - **URL:** `https://SEU-DOMINIO.com/api/webhooks/mercadopago`
   - **Eventos:** marque **Pagamentos** (payments).
3. No `.env` de produção, defina:
   ```env
   MERCADOPAGO_WEBHOOK_URL=https://SEU-DOMINIO.com
   ```
   (O código já concatena `/api/webhooks/mercadopago`.)

Em **desenvolvimento local** você pode deixar `MERCADOPAGO_WEBHOOK_URL` vazio; o pedido é criado e o link de pagamento funciona, mas a confirmação automática após o cliente pagar pode depender do retorno dele na URL de sucesso ou de você testar o webhook com um túnel (ngrok, etc.).

---

## 4. Arquivo `.env` no projeto

Na pasta do projeto (`revstore`):

1. Copie o exemplo:
   ```bash
   cp .env.example .env
   ```
2. Abra `.env` e preencha:

```env
# Obrigatório
DATABASE_URL="postgresql://USUARIO:SENHA@HOST:5432/revstore?schema=public"
MERCADOPAGO_ACCESS_TOKEN=APP_USR-xxxx...
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY=APP_USR-xxxx...

# Opcional (só em produção, para webhook)
MERCADOPAGO_WEBHOOK_URL=https://seu-dominio.com

# Opcional (não usado pelo código atual; reserve para futuro)
# ADMIN_SESSION_SECRET=uma_chave_aleatoria_longa
```

Salve o arquivo. **Nunca** faça commit do `.env` (ele já deve estar no `.gitignore`).

---

## 5. Rodar migrações e seed

No terminal, na pasta do projeto:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

- Cria as tabelas no PostgreSQL.
- Cria o usuário admin **admin@revstore.com** com senha **admin123**.
- Cria os 4 produtos (chapéu, moletom, blusa, chaveiro).

**Importante:** depois troque a senha do admin no painel ou criando outro usuário e desativando este.

---

## 6. Resumo rápido

| O que | Onde / Como |
|-------|-------------|
| Banco PostgreSQL | Serviço (Supabase, Neon, etc.) ou PostgreSQL local; URL no `DATABASE_URL`. |
| Mercado Pago | Developers → aplicação → Credenciais (Access Token + Chave pública). |
| `.env` | Copiar `.env.example` para `.env` e preencher as variáveis. |
| Tabelas + admin + produtos | `npm run db:push` e `npm run db:seed`. |
| Webhook | Só em produção; configurar no painel do MP e definir `MERCADOPAGO_WEBHOOK_URL`. |

Depois disso, `npm run dev` e acessar **http://localhost:3000** (loja) e **http://localhost:3000/admin** (login: admin@revstore.com / admin123).
