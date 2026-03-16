"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DeliveryNotice } from "@/components/delivery-notice";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types";
import { formatPrice, formatDate } from "@/lib/utils";
interface OrderResult {
  id: string;
  protocol: string;
  customerName: string;
  createdAt: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  items: Array<{
    id: string;
    productNameSnapshot: string;
    quantity: number;
    size: string | null;
    unitPrice: number;
  }>;
}

export default function ConsultarPedidoPage() {
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<{ protocol: string }>({
    defaultValues: { protocol: "" },
  });

  async function onSubmit(data: { protocol: string }) {
    const protocol = data.protocol.trim().toUpperCase();
    if (!protocol) {
      setError("Informe o protocolo.");
      return;
    }
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(`/api/order-by-protocol?protocol=${encodeURIComponent(protocol)}`);
      if (!res.ok) {
        setError("Pedido não encontrado.");
        return;
      }
      const json = await res.json();
      setOrder(json);
    } catch {
      setError("Erro ao consultar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold">Consultar pedido</h1>
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <p className="text-sm text-rev-gray-600">
            Digite o número do protocolo que você recebeu (ex: REV-2026-0001).
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="protocol" className="sr-only">
                Protocolo
              </Label>
              <Input
                id="protocol"
                placeholder="REV-2026-0001"
                className="font-mono uppercase"
                {...form.register("protocol")}
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Buscando..." : "Consultar"}
            </Button>
          </form>
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </CardContent>
      </Card>

      {order && (
        <div className="mx-auto mt-12 max-w-2xl space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl">Pedido {order.protocol}</CardTitle>
              <span className="rounded-full bg-rev-gray-200 px-3 py-1 text-sm font-medium">
                {ORDER_STATUS_LABELS[order.orderStatus as keyof typeof ORDER_STATUS_LABELS] ?? order.orderStatus}
              </span>
            </CardHeader>
            <CardContent className="space-y-4">
              <p><strong>Cliente:</strong> {order.customerName}</p>
              <p><strong>Data:</strong> {formatDate(order.createdAt)}</p>
              <p><strong>Pagamento:</strong> {PAYMENT_STATUS_LABELS[order.paymentStatus as keyof typeof PAYMENT_STATUS_LABELS] ?? order.paymentStatus}</p>
              <p className="text-xl font-bold text-rev-orange">
                Total: {formatPrice(Number(order.totalAmount))}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <h2 className="font-semibold">Itens</h2>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.productNameSnapshot} · {item.quantity}x ·{" "}
                    {item.size ?? "—"} · {formatPrice(Number(item.unitPrice))}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <DeliveryNotice />
        </div>
      )}
    </div>
  );
}
