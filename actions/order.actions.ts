"use server";

import { prisma } from "@/lib/db";
import { generateProtocol } from "@/repositories/protocol.repository";
import { createOrder } from "@/repositories/order.repository";
import { createPaymentPreference } from "@/services/mercado-pago.service";
import { ORDER_SALES_DEADLINE } from "@/types";
import type { PaymentMethod, Product } from "@prisma/client";

export interface CreateOrderInput {
  customerName: string;
  email: string;
  whatsapp: string;
  gc: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    productId: string;
    quantity: number;
    size: string;
  }>;
}

export interface CreateOrderResult {
  success: boolean;
  orderId?: string;
  protocol?: string;
  preferenceId?: string;
  initPoint?: string;
  error?: string;
}

export async function createOrderAction(
  input: CreateOrderInput,
  baseUrl: string
): Promise<CreateOrderResult> {
  const now = new Date();

  const { productsById } = await loadProducts(input.items);
  const validation = validateAndBuildOrderItems({
    items: input.items,
    productsById,
    now,
  });

  if (!validation.ok) {
    return { success: false, error: validation.error };
  }

  const { orderItems, totalAmount } = validation;

  const protocol = await generateProtocol();
  const order = await createOrder({
    protocol,
    customerName: input.customerName,
    customerEmail: input.email?.trim() || null,
    whatsapp: input.whatsapp,
    gc: input.gc,
    paymentMethod: input.paymentMethod,
    totalAmount,
    items: orderItems,
  });

  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return {
      success: true,
      orderId: order.id,
      protocol: order.protocol,
      error: "Pagamento não configurado. Use MERCADOPAGO_ACCESS_TOKEN.",
    };
  }

  try {
    const preference = await createPaymentPreference({
      orderId: order.id,
      protocol: order.protocol,
      totalAmount,
      customerName: input.customerName,
      customerEmail: input.email,
      backUrlSuccess: `${baseUrl}/pedido/confirmacao?orderId=${order.id}`,
      backUrlPending: `${baseUrl}/pedido/confirmacao?orderId=${order.id}&pending=1`,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { mercadoPagoPreferenceId: preference.id },
    });

    const initPoint =
      preference.init_point ?? (preference as any).sandbox_init_point ?? "";

    return {
      success: true,
      orderId: order.id,
      protocol: order.protocol,
      preferenceId: preference.id,
      initPoint,
    };
  } catch (e) {
    console.error("Mercado Pago preference error:", e);
    return {
      success: true,
      orderId: order.id,
      protocol: order.protocol,
      error: "Pedido criado, mas falha ao gerar link de pagamento. Entre em contato.",
    };
  }
}

function orderSalesClosed(now: Date): boolean {
  return now > ORDER_SALES_DEADLINE;
}

async function loadProducts(items: CreateOrderInput["items"]) {
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  const productsById = new Map<string, Product>(products.map((p) => [p.id, p]));

  return { productsById };
}

function validateAndBuildOrderItems(params: {
  items: CreateOrderInput["items"];
  productsById: Map<string, Product>;
  now: Date;
}):
  | {
      ok: true;
      orderItems: Array<{
        productId: string;
        productNameSnapshot: string;
        unitPrice: number;
        quantity: number;
        size: string | null;
      }>;
      totalAmount: number;
    }
  | {
      ok: false;
      error: string;
    } {
  const { items, productsById, now } = params;

  const orderItems: Array<{
    productId: string;
    productNameSnapshot: string;
    unitPrice: number;
    quantity: number;
    size: string | null;
  }> = [];

  let totalAmount = 0;

  for (const item of items) {
    const product = productsById.get(item.productId);
    if (!product) {
      return { ok: false, error: `Produto não encontrado: ${item.productId}` };
    }
    if (!product.active) {
      return { ok: false, error: `Produto indisponível: ${product.name}` };
    }

    if (product.productType === "MADE_TO_ORDER") {
      if (orderSalesClosed(now)) {
        return {
          ok: false,
          error: "Vendas por encomenda foram encerradas em 25/04.",
        };
      }
    } else {
      const available = product.stock ?? 0;
      if (available < item.quantity) {
        return {
          ok: false,
          error: `Estoque insuficiente para "${product.name}". Disponível: ${available}.`,
        };
      }
    }

    const unitPrice = Number(product.price);
    const subtotal = unitPrice * item.quantity;
    totalAmount += subtotal;

    orderItems.push({
      productId: product.id,
      productNameSnapshot: product.name,
      unitPrice,
      quantity: item.quantity,
      size: product.requiresSize ? item.size : null,
    });
  }

  return { ok: true, orderItems, totalAmount };
}

export async function confirmPaymentAndUpdateStock(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } } },
  });
  if (!order || order.paymentStatus !== "PENDING") return;

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { paymentStatus: "APPROVED" },
    });
    for (const item of order.items) {
      if (item.product.productType === "READY_STOCK" && item.product.stock != null) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }
  });
}
