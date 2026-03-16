import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateOrderStatus } from "@/repositories/order.repository";
import type { OrderStatus } from "@prisma/client";

const ALLOWED: OrderStatus[] = [
  "PAYMENT_PENDING_CONFIRMATION",
  "BEING_PROCESSED",
  "IN_EXECUTION",
  "READY_FOR_PICKUP",
];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { id } = await params;
  const body = await request.json();
  const orderStatus = body.orderStatus;
  if (!orderStatus || !ALLOWED.includes(orderStatus)) {
    return new Response("Invalid status", { status: 400 });
  }
  await updateOrderStatus(id, orderStatus);
  return Response.json({ ok: true });
}
