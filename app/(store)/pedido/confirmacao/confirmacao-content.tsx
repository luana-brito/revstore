"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart-context";

export function ConfirmacaoContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const protocolParam = searchParams.get("protocol");
  const pending = searchParams.get("pending");
  const { clearCart } = useCart();
  const [cleared, setCleared] = useState(false);
  const [protocolFromApi, setProtocolFromApi] = useState<string | null>(null);

  const protocol = protocolParam ?? protocolFromApi;

  useEffect(() => {
    if (orderId && !cleared) {
      clearCart();
      setCleared(true);
    }
  }, [orderId, clearCart, cleared]);

  useEffect(() => {
    if (orderId && !protocolParam) {
      fetch(`/api/order-by-id?orderId=${encodeURIComponent(orderId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => data?.protocol && setProtocolFromApi(data.protocol))
        .catch(() => {});
    }
  }, [orderId, protocolParam]);

  if (!orderId && !protocolParam) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Pedido não encontrado</h1>
        <Link href="/" className="mt-6 inline-block">
          <Button>Voltar ao início</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <div className="mx-auto max-w-lg rounded-xl border border-rev-gray-200 bg-white p-8">
        <h1 className="text-2xl font-bold text-rev-orange">Pedido realizado!</h1>
        {protocol ? (
          <p className="mt-4 text-lg font-mono font-semibold">{protocol}</p>
        ) : orderId ? (
          <p className="mt-4 text-sm text-rev-gray-600">Carregando protocolo...</p>
        ) : null}
        <p className="mt-4 text-rev-gray-600">
          {pending === "1"
            ? "Seu pagamento está pendente. Ao confirmar o pagamento, você receberá a confirmação."
            : "Guarde seu protocolo para acompanhar o pedido."}
        </p>
        <p className="mt-2 text-sm text-rev-gray-500">
          Use a página &quot;Consultar pedido&quot; e informe o protocolo para acompanhar.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link href="/consultar-pedido">
            <Button variant="outline">Consultar pedido</Button>
          </Link>
          <Link href="/produtos">
            <Button>Continuar comprando</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
