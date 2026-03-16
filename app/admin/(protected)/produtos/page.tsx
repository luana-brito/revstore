import Link from "next/link";
import { listProductsAdmin } from "@/repositories/product.repository";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProdutosPage() {
  const products = await listProductsAdmin();

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Produtos</h1>
        <Link href="/admin/produtos/novo">
          <Button>Novo produto</Button>
        </Link>
      </div>
      <div className="overflow-hidden rounded-lg border border-rev-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-rev-gray-200 bg-rev-gray-50">
            <tr>
              <th className="p-4 font-medium">Nome</th>
              <th className="p-4 font-medium">Tipo</th>
              <th className="p-4 font-medium">Preço</th>
              <th className="p-4 font-medium">Estoque</th>
              <th className="p-4 font-medium">Ativo</th>
              <th className="p-4 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-rev-gray-100 hover:bg-rev-gray-50">
                <td className="p-4 font-medium">{p.name}</td>
                <td className="p-4">
                  {p.productType === "READY_STOCK" ? "Pronta entrega" : "Encomenda"}
                </td>
                <td className="p-4">{formatPrice(Number(p.price))}</td>
                <td className="p-4">
                  {p.productType === "READY_STOCK" ? (
                    <span className={p.stock < 10 ? "text-rev-orange font-medium" : ""}>
                      {p.stock}
                    </span>
                  ) : "—"}
                </td>
                <td className="p-4">{p.active ? "Sim" : "Não"}</td>
                <td className="p-4">
                  <Link
                    href={`/admin/produtos/${p.id}`}
                    className="text-rev-orange hover:underline"
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
