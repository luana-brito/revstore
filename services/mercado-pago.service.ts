import { MercadoPagoConfig, Preference } from "mercadopago";

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
});

const preferenceClient = new Preference(client);

export interface CreatePreferenceParams {
  orderId: string;
  protocol: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  backUrlSuccess: string;
  backUrlPending: string;
}

export async function createPaymentPreference(params: CreatePreferenceParams) {
  const {
    orderId,
    protocol,
    totalAmount,
    customerName,
    customerEmail,
    backUrlSuccess,
    backUrlPending,
  } = params;
  const preference = await preferenceClient.create({
    body: {
      items: [
        {
          id: orderId,
          title: `REV Store - Pedido ${protocol}`,
          quantity: 1,
          unit_price: totalAmount,
          description: `Compra REV Store - ${customerName}`,
        },
      ],
      payer: {
        email: customerEmail,
      },
      external_reference: orderId,
      back_urls: {
        success: backUrlSuccess,
        pending: backUrlPending,
        failure: backUrlPending,
      },
      auto_return: "approved" as const,
      notification_url: process.env.MERCADOPAGO_WEBHOOK_URL
        ? `${process.env.MERCADOPAGO_WEBHOOK_URL}/api/webhooks/mercadopago`
        : undefined,
      statement_descriptor: "REV STORE",
    },
  });
  return preference;
}

export function getMercadoPagoScriptUrl(): string {
  const publicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY;
  if (!publicKey) return "";
  return `https://sdk.mercadopago.com/js/v2`;
}
