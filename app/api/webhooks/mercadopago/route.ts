import { NextRequest } from "next/server";
import { confirmPaymentAndUpdateStock } from "@/actions/order.actions";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const type = body.type;
    const data = body.data;

    if (type === "payment" && data?.id) {
      const paymentId = String(data.id);
      const res = await fetch(
        `https://api.mercadopago.com/v1/payments/${paymentId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
          },
        }
      );
      if (!res.ok) return new Response("Payment fetch failed", { status: 400 });
      const mp = await res.json();
      const orderId = mp.external_reference;
      if (!orderId) return new Response("OK", { status: 200 });

      const order = await prisma.order.findUnique({
        where: { id: orderId },
      });
      if (!order || order.paymentStatus === "APPROVED") {
        return new Response("OK", { status: 200 });
      }
      if (mp.status === "approved") {
        await confirmPaymentAndUpdateStock(orderId);
        await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: "APPROVED",
            mercadoPagoPaymentId: paymentId,
          },
        });
      } else if (["rejected", "cancelled"].includes(mp.status)) {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentStatus: mp.status === "cancelled" ? "CANCELLED" : "REJECTED",
            mercadoPagoPaymentId: paymentId,
          },
        });
      }
    }

    return new Response("OK", { status: 200 });
  } catch (e) {
    console.error("Webhook Mercado Pago error:", e);
    return new Response("Error", { status: 500 });
  }
}
