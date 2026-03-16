import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("orderId");
  if (!orderId?.trim()) {
    return new Response(JSON.stringify({ error: "orderId obrigatório" }), {
      status: 400,
    });
  }
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { protocol: true },
  });
  if (!order) {
    return new Response(JSON.stringify({ error: "Pedido não encontrado" }), {
      status: 404,
    });
  }
  return Response.json({ protocol: order.protocol });
}
