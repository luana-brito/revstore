import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;
  const body = await request.json();

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(body.name != null && { name: body.name }),
      ...(body.slug != null && { slug: body.slug }),
      ...(body.description != null && { description: body.description }),
      ...(body.price != null && { price: body.price }),
      ...(body.imageUrl != null && { imageUrl: body.imageUrl }),
      ...(body.productType != null && { productType: body.productType }),
      ...(body.productType === "READY_STOCK" && body.stock != null && { stock: body.stock }),
      ...(body.requiresSize != null && { requiresSize: body.requiresSize }),
      ...(body.active != null && { active: body.active }),
      ...(body.note != null && { note: body.note }),
      ...(body.orderSalesDeadline != null && {
        orderSalesDeadline: body.orderSalesDeadline
          ? new Date(body.orderSalesDeadline)
          : null,
      }),
    },
  });
  return Response.json(product);
}
