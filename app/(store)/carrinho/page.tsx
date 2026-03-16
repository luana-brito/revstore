"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, ShoppingBag } from "lucide-react";

export default function CarrinhoPage() {
  const { items, removeItem, updateQuantity, totalAmount, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="bg-gradient-to-b from-rev-gray-50 via-rev-white to-rev-gray-100 text-rev-gray-900">
        <div className="container mx-auto px-4 md:px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rev-orange/10 text-rev-orange">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Carrinho vazio</h1>
          <p className="mt-2 text-sm text-rev-gray-600">
            Adicione produtos para continuar.
          </p>
          <Link href="/produtos" className="mt-6 inline-block">
            <Button size="lg" className="rounded-full px-6">
              Ver produtos
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-rev-gray-50 via-rev-white to-rev-gray-100 text-rev-gray-900">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <h1 className="mb-2 text-3xl font-semibold tracking-tight">Carrinho</h1>
        <p className="mb-8 text-sm text-rev-gray-600">
          Revise seus itens antes de finalizar. Você poderá escolher o pagamento na próxima etapa.
        </p>
      <div className="grid gap-10 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2">
          <ul className="space-y-5">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.size}`}
                className="group flex gap-4 rounded-2xl border border-rev-gray-200 bg-white/95 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-rev-gray-100">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      width={96}
                      height={96}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-rev-gray-500">
                      Sem img
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-medium text-rev-gray-900">{item.name}</h2>
                      <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-rev-gray-50 px-3 py-1 text-xs font-medium text-rev-gray-700">
                        <span>Tamanho {item.size}</span>
                        <span className="h-1 w-1 rounded-full bg-rev-gray-300" />
                        <span>{formatPrice(item.price)}</span>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-rev-orange">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-sm text-rev-gray-600">
                    <span className="text-xs uppercase tracking-wide text-rev-gray-500">
                      Quantidade
                    </span>
                    <Input
                      type="number"
                      min={1}
                      max={99}
                      className="w-20 border-rev-gray-300 bg-white py-1 text-center text-sm"
                      value={item.quantity}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!isNaN(v))
                          updateQuantity(item.productId, item.size, v);
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.size)}
                  className="text-rev-gray-400 hover:text-red-600"
                  aria-label="Remover"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="sticky top-24 rounded-2xl border border-rev-gray-200 bg-white/95 p-6 shadow-md">
            <h2 className="text-lg font-semibold text-rev-gray-900">Resumo</h2>
            <p className="mt-2 text-rev-gray-600">
              {totalItems} {totalItems === 1 ? "item" : "itens"}
            </p>
            <p className="mt-4 text-2xl font-bold text-rev-orange">
              {formatPrice(totalAmount)}
            </p>
            <Link href="/checkout" className="mt-6 block">
              <Button className="w-full rounded-full" size="lg">
                Finalizar compra
              </Button>
            </Link>
            <Link href="/produtos" className="mt-4 block text-center text-sm text-rev-orange hover:underline">
              Continuar comprando
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
