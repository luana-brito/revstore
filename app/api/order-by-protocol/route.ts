import { NextRequest } from "next/server";
import { findOrderByProtocol } from "@/repositories/protocol.repository";

export async function GET(request: NextRequest) {
  const protocol = request.nextUrl.searchParams.get("protocol");
  if (!protocol?.trim()) {
    return new Response(JSON.stringify({ error: "Protocolo obrigatório" }), {
      status: 400,
    });
  }
  const order = await findOrderByProtocol(protocol);
  if (!order) {
    return new Response(JSON.stringify({ error: "Pedido não encontrado" }), {
      status: 404,
    });
  }
  return Response.json({
    id: order.id,
    protocol: order.protocol,
    customerName: order.customerName,
    createdAt: order.createdAt,
    totalAmount: Number(order.totalAmount),
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    items: order.items.map((i) => ({
      id: i.id,
      productNameSnapshot: i.productNameSnapshot,
      quantity: i.quantity,
      size: i.size,
      unitPrice: Number(i.unitPrice),
    })),
  });
}
