import { getOrdersStats } from "@/repositories/order.repository";
import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getOrdersStats();
  const readyStockProducts = await prisma.product.findMany({
    where: { productType: "READY_STOCK" },
    select: { id: true, name: true, stock: true },
  });

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rev-gray-600">
              Total de pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rev-gray-600">
              Pedidos pagos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-rev-gray-600">
              Pagamento pendente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-rev-orange">{stats.pending}</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pedidos por status</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {Object.entries(stats.byOrderStatus).map(([status, count]) => (
                <li key={status} className="flex justify-between text-sm">
                  <span>{ORDER_STATUS_LABELS[status as keyof typeof ORDER_STATUS_LABELS] ?? status}</span>
                  <span className="font-medium">{count}</span>
                </li>
              ))}
              {Object.keys(stats.byOrderStatus).length === 0 && (
                <li className="text-sm text-rev-gray-500">Nenhum pedido</li>
              )}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Por forma de pagamento</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {Object.entries(stats.byPayment).map(([method, count]) => (
                <li key={method} className="flex justify-between text-sm">
                  <span>{method === "PIX" ? "PIX" : "Cartão"}</span>
                  <span className="font-medium">{count}</span>
                </li>
              ))}
              {Object.keys(stats.byPayment).length === 0 && (
                <li className="text-sm text-rev-gray-500">Nenhum pedido</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Produtos mais vendidos</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {stats.topProducts.map((p) => (
                <li key={p.productId} className="flex justify-between text-sm">
                  <span>{p.productName}</span>
                  <span className="font-medium">{p.totalQuantity} un.</span>
                </li>
              ))}
              {stats.topProducts.length === 0 && (
                <li className="text-sm text-rev-gray-500">Nenhuma venda</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Estoque (pronta entrega)</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {readyStockProducts.map((p) => (
                <li
                  key={p.id}
                  className={`flex justify-between text-sm ${p.stock < 10 ? "text-rev-orange font-medium" : ""}`}
                >
                  <span>{p.name}</span>
                  <span>
                    {p.stock} un.
                    {p.stock < 10 && " (baixo)"}
                  </span>
                </li>
              ))}
              {readyStockProducts.length === 0 && (
                <li className="text-sm text-rev-gray-500">Nenhum produto com estoque</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
