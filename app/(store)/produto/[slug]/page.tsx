import { notFound } from "next/navigation";
import { findProductBySlug } from "@/repositories/product.repository";
import { ORDER_SALES_DEADLINE } from "@/types";
import { formatPrice } from "@/lib/utils";
import { DeliveryNotice } from "@/components/delivery-notice";
import { AddToCartForm } from "./add-to-cart-form";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await findProductBySlug(slug);
  if (!product) notFound();

  const now = new Date();
  const isEncomenda = product.productType === "MADE_TO_ORDER";
  const salesClosed = isEncomenda && now > ORDER_SALES_DEADLINE;
  const canBuy = !salesClosed && (product.productType === "READY_STOCK" ? product.stock > 0 : true);

  return (
    <div className="bg-gradient-to-b from-rev-gray-50 via-rev-white to-rev-gray-100 text-rev-gray-900">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-square overflow-hidden rounded-2xl bg-rev-gray-100 shadow-sm">
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt={product.name}
                width={600}
                height={600}
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-rev-gray-500 text-sm">
                Sem imagem
              </div>
            )}
          </div>
          <div className="flex flex-col">
            <div className="mb-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-rev-gray-100 px-2 py-1 text-xs font-medium text-rev-gray-800 border border-rev-gray-200">
                {isEncomenda ? "Por encomenda" : "Pronta entrega"}
              </span>
              {salesClosed && (
                <span className="rounded-full bg-rev-gray-200 px-2 py-1 text-xs font-medium text-rev-gray-900">
                  Vendas encerradas
                </span>
              )}
              {product.productType === "READY_STOCK" && product.stock < 10 && product.stock > 0 && (
                <span className="rounded-full bg-rev-orange/10 px-2 py-1 text-xs font-medium text-rev-orange border border-rev-orange/40">
                  Últimas unidades
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-2xl font-semibold text-rev-orange">
              {formatPrice(Number(product.price))}
            </p>
            {product.description && (
              <p className="mt-4 text-sm text-rev-gray-700">{product.description}</p>
            )}
            {product.note && (
              <p className="mt-3 rounded-lg border border-rev-orange/40 bg-rev-orange/5 p-3 text-sm text-rev-gray-900">
                {product.note}
              </p>
            )}
            <div className="mt-8 rounded-2xl border border-rev-gray-200 bg-white/90 p-5 shadow-sm">
              <AddToCartForm
                product={{
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: Number(product.price),
                  imageUrl: product.imageUrl,
                  productType: product.productType,
                  requiresSize: product.requiresSize,
                  note: product.note,
                }}
                canBuy={canBuy}
                maxStock={product.productType === "READY_STOCK" ? product.stock : undefined}
              />
            </div>
            <div className="mt-8">
              <DeliveryNotice />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
