import Link from "next/link";
import { findActiveProducts } from "@/repositories/product.repository";
import { ORDER_SALES_DEADLINE } from "@/types";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function ProdutosPage() {
  const products = await findActiveProducts();
  const now = new Date();
  const encomendaClosed = now > ORDER_SALES_DEADLINE;

  return (
    <div className="bg-gradient-to-b from-rev-gray-50 via-rev-white to-rev-gray-100 text-rev-gray-900">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <h1 className="mb-2 text-3xl font-bold tracking-tight">Produtos</h1>
        <p className="mb-8 text-sm text-rev-gray-600">
          Escolha seu tamanho, finalize pelo site e retire nos cultos.
        </p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => {
            const isEncomenda = p.productType === "MADE_TO_ORDER";
            const salesClosed = isEncomenda && encomendaClosed;
            return (
              <Link
                key={p.id}
                href={`/produto/${p.slug}`}
                className="group overflow-hidden rounded-2xl border border-rev-gray-200 bg-white/90 transition hover:-translate-y-1 hover:border-rev-orange/40 hover:shadow-lg"
              >
                <div className="aspect-square bg-rev-gray-100">
                  {p.imageUrl ? (
                    <Image
                      src={p.imageUrl}
                      alt={p.name}
                      width={400}
                      height={400}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-rev-gray-400">
                      Sem imagem
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="mb-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-rev-gray-100 px-2 py-0.5 text-xs font-medium text-rev-gray-800">
                      {isEncomenda ? "Por encomenda" : "Pronta entrega"}
                    </span>
                    {salesClosed && (
                      <span className="rounded-full bg-rev-gray-200 px-2 py-0.5 text-xs font-medium text-rev-gray-900">
                        Vendas encerradas
                      </span>
                    )}
                  </div>
                  <h2 className="font-semibold text-rev-gray-900">{p.name}</h2>
                  <p className="mt-1 text-sm text-rev-gray-600 line-clamp-2">
                    {p.description ?? "Produto oficial REV Store."}
                  </p>
                  <p className="mt-3 text-rev-orange font-semibold">
                    {formatPrice(Number(p.price))}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
