import { prisma } from "@/lib/db";
import type { OrderStatus, PaymentStatus } from "@prisma/client";

export async function createOrder(data: {
  protocol: string;
  customerName: string;
  customerEmail?: string | null;
  whatsapp: string;
  gc: string;
  paymentMethod: string;
  totalAmount: number;
  mercadoPagoPreferenceId?: string;
  items: Array<{
    productId: string;
    productNameSnapshot: string;
    unitPrice: number;
    quantity: number;
    size: string | null;
  }>;
}) {
  return prisma.order.create({
    data: {
      protocol: data.protocol,
      customerName: data.customerName,
      customerEmail: data.customerEmail ?? null,
      whatsapp: data.whatsapp,
      gc: data.gc as any,
      paymentMethod: data.paymentMethod as any,
      totalAmount: data.totalAmount,
      mercadoPagoPreferenceId: data.mercadoPagoPreferenceId,
      items: {
        create: data.items,
      },
    },
    include: { items: true },
  });
}

export async function findOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });
}

export async function updateOrderPayment(
  orderId: string,
  data: { paymentStatus: string; mercadoPagoPaymentId?: string }
) {
  return prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: data.paymentStatus as any,
      mercadoPagoPaymentId: data.mercadoPagoPaymentId,
    },
  });
}

export async function updateOrderStatus(orderId: string, orderStatus: OrderStatus) {
  return prisma.order.update({
    where: { id: orderId },
    data: { orderStatus },
  });
}

export async function listOrdersAdmin(filters?: {
  protocol?: string;
  customerName?: string;
  whatsapp?: string;
  orderStatus?: OrderStatus;
  paymentStatus?: PaymentStatus;
}) {
  const where: any = {};
  if (filters?.protocol)
    where.protocol = { contains: filters.protocol, mode: "insensitive" };
  if (filters?.customerName)
    where.customerName = { contains: filters.customerName, mode: "insensitive" };
  if (filters?.whatsapp) where.whatsapp = { contains: filters.whatsapp, mode: "insensitive" };
  if (filters?.orderStatus) where.orderStatus = filters.orderStatus;
  if (filters?.paymentStatus) where.paymentStatus = filters.paymentStatus;

  return prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrdersStats() {
  const [total, paid, pending, byOrderStatus, byPayment, topProducts] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: "APPROVED" } }),
    prisma.order.count({ where: { paymentStatus: "PENDING" } }),
    prisma.order.groupBy({
      by: ["orderStatus"],
      _count: true,
    }),
    prisma.order.groupBy({
      by: ["paymentMethod"],
      _count: true,
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
    }),
  ]);

  const topSorted = topProducts
    .sort((a, b) => (b._sum.quantity ?? 0) - (a._sum.quantity ?? 0))
    .slice(0, 10);
  const productIds = topSorted.map((p) => p.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true },
  });
  const productMap = Object.fromEntries(products.map((p) => [p.id, p.name]));

  return {
    total,
    paid,
    pending,
    byOrderStatus: Object.fromEntries(
      byOrderStatus.map((s) => [s.orderStatus, s._count])
    ),
    byPayment: Object.fromEntries(byPayment.map((p) => [p.paymentMethod, p._count])),
    topProducts: topSorted.map((p) => ({
      productId: p.productId,
      productName: productMap[p.productId] ?? "—",
      totalQuantity: p._sum.quantity ?? 0,
    })),
  };
}
