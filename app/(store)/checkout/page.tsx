"use client";

import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { CheckoutForm } from "./checkout-form";
import { formatPrice } from "@/lib/utils";
import { DeliveryNotice } from "@/components/delivery-notice";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CheckoutPage() {
  const { items, totalAmount, totalItems } = useCart();
  const router = useRouter();

  if (items.length === 0) {
    return (
      <div className="bg-gradient-to-b from-rev-gray-50 via-rev-white to-rev-gray-100 text-rev-gray-900">
        <div className="container mx-auto px-4 md:px-6 py-16 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Carrinho vazio</h1>
          <p className="mt-2 text-sm text-rev-gray-600">
            Adicione produtos para finalizar sua compra.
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
        <h1 className="mb-2 text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="mb-8 text-sm text-rev-gray-600 max-w-xl">
          Preencha seus dados, escolha a forma de pagamento e finalize seu pedido. Você receberá um protocolo para acompanhar tudo.
        </p>
        <div className="grid gap-10 lg:grid-cols-3 items-start">
          <div className="lg:col-span-2 rounded-2xl border border-rev-gray-200 bg-white/95 p-6 shadow-sm">
            <CheckoutForm
              items={items}
              totalAmount={totalAmount}
              onSuccess={(result) => {
                if (result.initPoint) {
                  window.location.href = result.initPoint;
                } else {
                  router.push(
                    `/pedido/confirmacao?orderId=${result.orderId}&protocol=${result.protocol}`,
                  );
                }
              }}
              onError={(msg) => alert(msg)}
            />
          </div>
          <div className="space-y-6">
            <div className="rounded-2xl border border-rev-gray-200 bg-white/95 p-6 shadow-md">
              <h2 className="text-lg font-semibold text-rev-gray-900">Resumo do pedido</h2>
              <p className="mt-2 text-sm text-rev-gray-600">
                {totalItems} {totalItems === 1 ? "item" : "itens"}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-rev-gray-700">
                {items.map((i) => (
                  <li key={`${i.productId}-${i.size}`}>
                    {i.name} · {i.size} · {i.quantity}x {formatPrice(i.price)}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xl font-bold text-rev-orange">
                Total: {formatPrice(totalAmount)}
              </p>
            </div>
            <DeliveryNotice />
          </div>
        </div>
      </div>
    </div>
  );
}
