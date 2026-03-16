import { notFound } from "next/navigation";
import Link from "next/link";
import { findOrderById } from "@/repositories/order.repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types";
import { formatPrice, formatDate } from "@/lib/utils";
import { UpdateOrderStatusForm } from "@/components/admin/update-order-status-form";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function AdminPedidoDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const order = await findOrderById(id);
  if (!order) notFound();

  return (
    <div>
      <Link href="/admin/pedidos" className="text-sm text-rev-orange hover:underline">
        ← Voltar aos pedidos
      </Link>
      <h1 className="mt-4 mb-8 text-2xl font-bold">Pedido {order.protocol}</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dados do cliente</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><strong>Nome:</strong> {order.customerName}</p>
            <p><strong>WhatsApp:</strong> {order.whatsapp}</p>
            <p><strong>GC:</strong> {order.gc}</p>
            <p><strong>Data:</strong> {formatDate(order.createdAt)}</p>
            <p><strong>Forma de pagamento:</strong> {order.paymentMethod}</p>
            <p><strong>Status pagamento:</strong> {PAYMENT_STATUS_LABELS[order.paymentStatus]}</p>
            <p><strong>Total:</strong> {formatPrice(Number(order.totalAmount))}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Status do pedido</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">{ORDER_STATUS_LABELS[order.orderStatus]}</p>
            <UpdateOrderStatusForm orderId={order.id} currentStatus={order.orderStatus} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {order.items.map((item) => (
              <li key={item.id}>
                {item.productNameSnapshot} · {item.quantity}x · {item.size ?? "—"} ·{" "}
                {formatPrice(Number(item.unitPrice))} ={" "}
                {formatPrice(Number(item.unitPrice) * item.quantity)}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
