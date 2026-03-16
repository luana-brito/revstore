"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";

export function Header() {
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-rev-gray-200 bg-gradient-to-r from-rev-white via-rev-gray-50 to-rev-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="text-xl font-bold text-rev-black font-logo tracking-[0.18em]">
          REV <span className="text-rev-orange">STORE</span>
        </Link>
        <nav className="flex items-center gap-4 md:gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-rev-gray-700 hover:text-rev-orange"
          >
            Início
          </Link>
          <Link
            href="/produtos"
            className="text-sm font-medium text-rev-gray-700 hover:text-rev-orange"
          >
            Produtos
          </Link>
          <Link
            href="/consultar-pedido"
            className="text-sm font-medium text-rev-gray-700 hover:text-rev-orange"
          >
            Consultar pedido
          </Link>
          <Link href="/carrinho">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rev-orange text-xs font-medium text-white">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
