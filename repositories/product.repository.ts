import { prisma } from "@/lib/db";
import type { ProductType } from "@prisma/client";

export async function findActiveProducts() {
  return prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function findProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, active: true },
  });
}

export async function findProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
  });
}

export async function updateProductStock(productId: string, delta: number) {
  return prisma.product.update({
    where: { id: productId },
    data: { stock: { increment: delta } },
  });
}

export async function listProductsAdmin(filters?: { active?: boolean; productType?: ProductType }) {
  return prisma.product.findMany({
    where: filters,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orderItems: true } } },
  });
}
