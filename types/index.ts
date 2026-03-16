import type { ProductType, PaymentStatus, OrderStatus, PaymentMethod, GcOption } from "@prisma/client";

export type { ProductType, PaymentStatus, OrderStatus, PaymentMethod, GcOption };

export const GC_OPTIONS: { value: GcOption; label: string }[] = [
  { value: "RENOVADAS", label: "Renovadas" },
  { value: "REDIMIDAS", label: "Redimidas" },
  { value: "AVIVADOS", label: "Avivados" },
  { value: "AMPARADOS", label: "Amparados" },
  { value: "ENVIADOS", label: "Enviados" },
  { value: "NOT_FROM_TRIBE", label: "Não sou da tribo" },
];

export const SIZE_OPTIONS = ["PP", "P", "M", "G", "GG"] as const;
export type SizeOption = (typeof SIZE_OPTIONS)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PAYMENT_PENDING_CONFIRMATION: "Pagamento pendente de confirmação",
  BEING_PROCESSED: "Pedido sendo processado",
  IN_EXECUTION: "Pedido em execução",
  READY_FOR_PICKUP: "Pedido em separação para entrega",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pendente",
  APPROVED: "Aprovado",
  REJECTED: "Rejeitado",
  CANCELLED: "Cancelado",
};

export const DELIVERY_NOTICE =
  "Os pedidos serão retirados na Igreja VEM em dias de culto. Caso queira receber em outro local ou data, entre em contato para entender disponibilidade e condições.";

export const ORDER_SALES_DEADLINE = new Date("2026-04-25T23:59:59.999Z");

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  imageUrl?: string | null;
  quantity: number;
  size: string;
  productType: ProductType;
  requiresSize: boolean;
  note?: string | null;
}

export interface CheckoutFormData {
  customerName: string;
  whatsapp: string;
  gc: GcOption;
  paymentMethod: PaymentMethod;
}
