"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types";
import type { OrderStatus, PaymentStatus } from "@prisma/client";

const orderStatuses: OrderStatus[] = [
  "PAYMENT_PENDING_CONFIRMATION",
  "BEING_PROCESSED",
  "IN_EXECUTION",
  "READY_FOR_PICKUP",
];
const paymentStatuses: PaymentStatus[] = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"];

interface FiltersForm {
  protocol: string;
  customerName: string;
  whatsapp: string;
  orderStatus: string;
  paymentStatus: string;
}

export function OrderFilters({
  defaultProtocol,
  defaultCustomerName,
  defaultWhatsapp,
  defaultOrderStatus,
  defaultPaymentStatus,
}: {
  defaultProtocol?: string;
  defaultCustomerName?: string;
  defaultWhatsapp?: string;
  defaultOrderStatus?: string;
  defaultPaymentStatus?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm<FiltersForm>({
    defaultValues: {
      protocol: defaultProtocol ?? "",
      customerName: defaultCustomerName ?? "",
      whatsapp: defaultWhatsapp ?? "",
      orderStatus: defaultOrderStatus ?? "__all__",
      paymentStatus: defaultPaymentStatus ?? "__all__",
    },
  });

  function onSubmit(data: FiltersForm) {
    const p = new URLSearchParams();
    if (data.protocol) p.set("protocol", data.protocol);
    if (data.customerName) p.set("customerName", data.customerName);
    if (data.whatsapp) p.set("whatsapp", data.whatsapp);
    if (data.orderStatus && data.orderStatus !== "__all__") p.set("orderStatus", data.orderStatus);
    if (data.paymentStatus && data.paymentStatus !== "__all__") p.set("paymentStatus", data.paymentStatus);
    router.push(`/admin/pedidos?${p.toString()}`);
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="mb-6 grid gap-4 rounded-lg border border-rev-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div>
        <Label className="text-xs">Protocolo</Label>
        <Input
          className="mt-1"
          placeholder="REV-2026-0001"
          {...form.register("protocol")}
        />
      </div>
      <div>
        <Label className="text-xs">Nome</Label>
        <Input
          className="mt-1"
          placeholder="Nome do cliente"
          {...form.register("customerName")}
        />
      </div>
      <div>
        <Label className="text-xs">WhatsApp</Label>
        <Input
          className="mt-1"
          placeholder="Telefone"
          {...form.register("whatsapp")}
        />
      </div>
      <div>
        <Label className="text-xs">Status pedido</Label>
        <Select
          value={form.watch("orderStatus")}
          onValueChange={(v) => form.setValue("orderStatus", v)}
        >
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">Todos</SelectItem>
            {orderStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label className="text-xs">Status pagamento</Label>
        <Select
          value={form.watch("paymentStatus")}
          onValueChange={(v) => form.setValue("paymentStatus", v)}
        >
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">Todos</SelectItem>
            {paymentStatuses.map((s) => (
              <SelectItem key={s} value={s}>
                {PAYMENT_STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end sm:col-span-2 lg:col-span-5">
        <Button type="submit">Filtrar</Button>
      </div>
    </form>
  );
}
