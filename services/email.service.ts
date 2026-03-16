import { Resend } from "resend";
import nodemailer from "nodemailer";

const from = process.env.EMAIL_FROM ?? "RevStore <onboarding@resend.dev>";

function getHtml(protocol: string, customerName: string): string {
  return `
    <p>Olá, <strong>${escapeHtml(customerName)}</strong>!</p>
    <p>Seu pedido foi registrado com sucesso.</p>
    <p><strong>Protocolo:</strong> <code style="font-size:1.1em;background:#f0f0f0;padding:4px 8px;border-radius:4px;">${escapeHtml(protocol)}</code></p>
    <p>Use este número na página <strong>Consultar pedido</strong> para acompanhar seu pedido.</p>
    <p>— RevStore</p>
  `.trim();
}

function getText(protocol: string, customerName: string): string {
  return `Olá, ${customerName}!\n\nSeu pedido foi registrado com sucesso.\n\nProtocolo: ${protocol}\n\nUse este número na página "Consultar pedido" para acompanhar seu pedido.\n\n— RevStore`;
}

export async function sendProtocolEmail(params: {
  to: string;
  protocol: string;
  customerName: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { to, protocol, customerName } = params;
  const toTrimmed = to?.trim();

  if (!toTrimmed) {
    return { ok: false, error: "E-mail do destinatário não informado." };
  }

  const subject = `Seu protocolo de pedido: ${protocol}`;

  // Opção 1: Resend (mais fácil — só precisa de RESEND_API_KEY)
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: from.startsWith("RevStore") ? from : `RevStore <${from}>`,
        to: toTrimmed,
        subject,
        html: getHtml(protocol, customerName),
        text: getText(protocol, customerName),
      });
      if (error) {
        console.error("[email] Resend error:", error);
        return { ok: false, error: error.message };
      }
      return { ok: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[email] Erro ao enviar protocolo (Resend):", message);
      return { ok: false, error: message };
    }
  }

  // Opção 2: SMTP (Gmail, Outlook, etc.)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM ?? "RevStore <noreply@revstore.com>",
        to: toTrimmed,
        subject,
        text: getText(protocol, customerName),
        html: getHtml(protocol, customerName),
      });
      return { ok: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("[email] Erro ao enviar protocolo (SMTP):", message);
      return { ok: false, error: message };
    }
  }

  console.warn(
    "[email] Nenhum serviço de e-mail configurado. Adicione RESEND_API_KEY ou SMTP (veja CONFIGURAR-EMAIL.md)."
  );
  return { ok: false, error: "Serviço de e-mail não configurado." };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
