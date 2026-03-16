import Link from "next/link";
import { formatPrice, formatDate } from "@/lib/utils";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types";
import type { Order } from "@prisma/client";

interface OrderWithItems extends Order {
  items: Array<{ id: string; quantity: number; productNameSnapshot: string }>;
}

export function OrdersTable({ orders }: { orders: OrderWithItems[] }) {
  if (orders.length === 0) {
    return (
      <p className="rounded-lg border border-rev-gray-200 bg-white p-8 text-center text-rev-gray-600">
        Nenhum pedido encontrado.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-rev-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-rev-gray-200 bg-rev-gray-50">
          <tr>
            <th className="p-4 font-medium">Protocolo</th>
            <th className="p-4 font-medium">Cliente</th>
            <th className="p-4 font-medium">Data</th>
            <th className="p-4 font-medium">Total</th>
            <th className="p-4 font-medium">Status pedido</th>
            <th className="p-4 font-medium">Pagamento</th>
            <th className="p-4 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-rev-gray-100 hover:bg-rev-gray-50">
              <td className="p-4 font-mono">{order.protocol}</td>
              <td className="p-4">{order.customerName}</td>
              <td className="p-4">{formatDate(order.createdAt)}</td>
              <td className="p-4">{formatPrice(Number(order.totalAmount))}</td>
              <td className="p-4">{ORDER_STATUS_LABELS[order.orderStatus]}</td>
              <td className="p-4">{PAYMENT_STATUS_LABELS[order.paymentStatus]}</td>
              <td className="p-4">
                <Link
                  href={`/admin/pedidos/${order.id}`}
                  className="text-rev-orange hover:underline"
                >
                  Ver
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
