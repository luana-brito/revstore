import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HeroEffects } from "@/components/hero-effects";
import { findActiveProducts } from "@/repositories/product.repository";
import { ORDER_SALES_DEADLINE } from "@/types";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const allProducts = await findActiveProducts();
  const products = allProducts.slice(0, 3);
  const now = new Date();
  const encomendaClosed = now > ORDER_SALES_DEADLINE;

  return (
    <div className="bg-gradient-to-b from-rev-gray-50 via-rev-white to-rev-gray-100 text-rev-gray-900">
      {/* HERO — pegada clara + raios e efeito de relâmpago */}
      <section
        className="relative min-h-[70vh] overflow-hidden border-b border-rev-gray-200"
        style={{
          backgroundImage: "linear-gradient(to left top, #662E03, #793704, #8D3F04, #A24803, #B75103)",
        }}
      >
        <HeroEffects />
        <div className="container relative z-10 mx-auto flex min-h-[70vh] items-center px-4 md:px-6 py-16 md:py-24">
          <div className="max-w-xl space-y-6">
            <p className="text-xs tracking-[0.3em] text-rev-orange uppercase">
              Tribo REV
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-rev-gray-950 drop-shadow-[0_2px_16px_rgba(255,255,255,0.8)] sm:text-5xl md:text-6xl font-logo">
              REV <span className="text-rev-orange">STORE</span>
            </h1>
            <p className="text-lg text-rev-gray-700 max-w-md drop-shadow-[0_1px_8px_rgba(255,255,255,0.6)]">
              A loja oficial da Tribo REV. Peças pensadas para quem Revoluciona.
            </p>
            <a href="#produtos" className="inline-block">
              <Button
                size="lg"
                className="mt-4 bg-rev-orange text-white shadow-lg hover:bg-rev-orange-dark hover:shadow-xl"
              >
                Ver produtos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* APRESENTAÇÃO DA LOJA */}
      <section className="border-b border-rev-gray-200 bg-rev-gray-50/80">
        <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
          <div className="max-w-2xl space-y-4">
            <h2 className="text-sm font-semibold tracking-[0.25em] text-rev-orange uppercase">
              Sobre a loja
            </h2>
            <p className="text-xl font-semibold text-rev-gray-900">
              Nossa loja, nossa tribo.
            </p>
            <p className="text-sm text-rev-gray-600">
              Aqui você encontra as peças oficiais da REV, pensadas para quem vive o
              que carrega na estampa.
            </p>
            <p className="text-sm text-rev-gray-600">
              Neste primeiro drop, estamos funcionando por encomenda. As vendas
              dessa coleção ficam abertas até o dia{" "}
              <span className="font-semibold">25/04</span>. Depois dessa data,
              seguimos apenas com os produtos que tiverem estoque disponível,
              enquanto iniciamos a produção das encomendas para entregar tudo com a
              melhor qualidade possível.
            </p>
            <p className="text-sm text-rev-gray-500">
              A ideia é simples: menos correria, mais excelência. Garanta a sua
              peça, a gente produz com calma e entrega do jeito que você merece.
            </p>
          </div>
        </div>
      </section>

      {/* PRODUTOS EM DESTAQUE */}
      <section
        id="produtos"
        className="container mx-auto px-4 md:px-6 py-16 md:py-20"
      >
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-rev-orange uppercase">
              Drop atual
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-rev-gray-900">
              Produtos
            </h2>
          </div>
          <Link
            href="/produtos"
            className="text-sm font-medium text-rev-gray-600 hover:text-rev-orange"
          >
            Ver todos os produtos
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
          {products.map((p: any) => {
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
                      <span className="rounded-full bg-rev-gray-200 px-2 py-0.5 text-xs font-medium text-rev-gray-800">
                        Vendas encerradas
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-rev-gray-900">{p.name}</h3>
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
      </section>
    </div>
  );
}
