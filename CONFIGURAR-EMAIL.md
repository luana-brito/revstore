# Como fazer o protocolo chegar por e-mail

O cliente só recebe o protocolo por e-mail se um serviço de e-mail estiver configurado. Escolha **uma** das opções abaixo.

---

## Opção 1: Resend (mais fácil — recomendado)

Só precisa de **uma chave** no `.env`. Conta gratuita com limite de envios.

### Passo a passo

1. **Crie uma conta** em [resend.com](https://resend.com) (grátis).

2. **Crie uma API Key**  
   - No painel: **API Keys** → **Create API Key**  
   - Copie a chave (começa com `re_`).

3. **Verifique um domínio** (ou use o de teste)  
   - Para produção: **Domains** → adicione seu domínio e siga as instruções (DNS).  
   - Para testar: você pode usar o domínio de exemplo do Resend (os e-mails chegam, mas o “De” será algo como `onboarding@resend.dev`).

4. **No seu `.env`** (na pasta do projeto), adicione **uma linha**:

   ```env
   RESEND_API_KEY=re_sua_chave_aqui
   ```

5. **(Opcional)** Se tiver domínio verificado e quiser que o “De” seja seu e-mail:

   ```env
   EMAIL_FROM=RevStore <noreply@seudominio.com.br>
   ```

6. **Reinicie o servidor** (pare o `npm run dev` e rode de novo).

Pronto. Ao finalizar um pedido, o protocolo será enviado para o e-mail informado no checkout.

---

## Opção 2: Gmail (SMTP)

Use uma conta Gmail. É preciso usar **senha de app** (não a senha normal da conta).

### Passo a passo

1. **Ative a verificação em 2 etapas** na sua conta Google  
   - [myaccount.google.com/security](https://myaccount.google.com/security)

2. **Crie uma “Senha de app”**  
   - [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)  
   - Selecione “E-mail” e “Outro (nome personalizado)” (ex.: “RevStore”).  
   - Copie a senha de 16 caracteres.

3. **No seu `.env`**, adicione:

   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=seuemail@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx
   EMAIL_FROM=RevStore <seuemail@gmail.com>
   ```

   Substitua `seuemail@gmail.com` e `xxxx xxxx xxxx xxxx` pelo seu e-mail e pela senha de app (pode ser com ou sem espaços).

4. **Reinicie o servidor.**

---

## Conferir se está funcionando

1. Deixe o servidor rodando (`npm run dev`).
2. Faça um pedido de teste no checkout usando **seu próprio e-mail**.
3. Confira a caixa de entrada (e o spam).
4. No terminal onde o app está rodando, se algo der errado pode aparecer `[email] Erro ao enviar protocolo:`.

---

## Resumo das variáveis

| Variável        | Quando usar   | Exemplo                          |
|-----------------|---------------|----------------------------------|
| `RESEND_API_KEY`| Opção 1       | `re_xxxxxxxxxxxx`                |
| `SMTP_HOST`     | Opção 2       | `smtp.gmail.com`                 |
| `SMTP_PORT`     | Opção 2       | `587`                            |
| `SMTP_USER`     | Opção 2       | seu e-mail                       |
| `SMTP_PASS`     | Opção 2       | senha de app                     |
| `EMAIL_FROM`    | Opcional      | `RevStore <noreply@dominio.com>` |

Se **nenhuma** opção estiver configurada, o pedido é criado normalmente e o protocolo aparece na tela de confirmação; só não será enviado por e-mail.
