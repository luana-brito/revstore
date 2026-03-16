import { Suspense } from "react";
import { listOrdersAdmin } from "@/repositories/order.repository";
import { OrderFilters } from "@/components/admin/order-filters";
import { OrdersTable } from "@/components/admin/orders-table";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminPedidosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const protocol = typeof params.protocol === "string" ? params.protocol : undefined;
  const customerName = typeof params.customerName === "string" ? params.customerName : undefined;
  const whatsapp = typeof params.whatsapp === "string" ? params.whatsapp : undefined;
  const orderStatus = typeof params.orderStatus === "string" ? params.orderStatus : undefined;
  const paymentStatus = typeof params.paymentStatus === "string" ? params.paymentStatus : undefined;

  const orders = await listOrdersAdmin({
    protocol: protocol || undefined,
    customerName: customerName || undefined,
    whatsapp: whatsapp || undefined,
    orderStatus: orderStatus as any,
    paymentStatus: paymentStatus as any,
  });

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold">Pedidos</h1>
      <OrderFilters
        defaultProtocol={protocol}
        defaultCustomerName={customerName}
        defaultWhatsapp={whatsapp}
        defaultOrderStatus={orderStatus}
        defaultPaymentStatus={paymentStatus}
      />
      <Suspense fallback={<p>Carregando...</p>}>
        <OrdersTable orders={orders} />
      </Suspense>
    </div>
  );
}
