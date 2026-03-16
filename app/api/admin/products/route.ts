import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const body = await request.json();
  const slug =
    body.slug?.trim() ||
    (body.name || "").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  if (!slug) return Response.json({ error: "Slug ou nome obrigatório" }, { status: 400 });

  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) return Response.json({ error: "Slug já existe" }, { status: 400 });

  const product = await prisma.product.create({
    data: {
      name: body.name ?? "Produto",
      slug,
      description: body.description ?? null,
      price: body.price ?? 0,
      imageUrl: body.imageUrl ?? null,
      productType: body.productType ?? "MADE_TO_ORDER",
      stock: body.productType === "READY_STOCK" ? (body.stock ?? 0) : 0,
      requiresSize: body.requiresSize ?? true,
      active: body.active ?? true,
      note: body.note ?? null,
      orderSalesDeadline: body.orderSalesDeadline
        ? new Date(body.orderSalesDeadline)
        : null,
    },
  });
  return Response.json(product);
}
