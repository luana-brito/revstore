"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUS_LABELS } from "@/types";
import type { OrderStatus } from "@prisma/client";

const STATUSES: OrderStatus[] = [
  "PAYMENT_PENDING_CONFIRMATION",
  "BEING_PROCESSED",
  "IN_EXECUTION",
  "READY_FOR_PICKUP",
];

export function UpdateOrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const status = (form.elements.namedItem("status") as HTMLSelectElement)?.value;
    if (!status) return;
    await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: status }),
    });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-4">
      <select
        name="status"
        defaultValue={currentStatus}
        className="h-10 rounded-lg border border-rev-gray-300 px-3 py-2 text-sm"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      <Button type="submit">Atualizar status</Button>
    </form>
  );
}
