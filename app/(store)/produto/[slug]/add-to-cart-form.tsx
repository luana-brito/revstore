"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/context/cart-context";
import { SIZE_OPTIONS } from "@/types";
import type { ProductType } from "@prisma/client";

const schema = z.object({
  quantity: z.number().int().min(1),
  size: z.union([
    z.enum(SIZE_OPTIONS as unknown as [string, ...string[]]),
    z.literal("Único"),
  ]),
});

type FormData = z.infer<typeof schema>;

interface AddToCartFormProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    imageUrl?: string | null;
    productType: ProductType;
    requiresSize: boolean;
    note?: string | null;
  };
  canBuy: boolean;
  maxStock?: number;
}

export function AddToCartForm({ product, canBuy, maxStock }: AddToCartFormProps) {
  const { addItem } = useCart();
  const [success, setSuccess] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      quantity: 1,
      size: product.requiresSize ? "M" : "Único",
    },
  });

  const effectiveMax = maxStock != null ? Math.min(maxStock, 99) : 99;

  useEffect(() => {
    if (!product.requiresSize) form.setValue("size", "Único");
  }, [product.requiresSize, form]);

  function onSubmit(data: FormData) {
    const qty = Math.min(data.quantity, effectiveMax);
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: qty,
      size: data.size,
      productType: product.productType,
      requiresSize: product.requiresSize,
      note: product.note,
    });
    setSuccess(true);
  }

  if (!canBuy) {
    return (
      <div className="rounded-lg border border-rev-gray-200 bg-rev-gray-50 p-4 text-center text-rev-gray-600">
        Este produto não está disponível para compra no momento.
      </div>
    );
  }

  return (
    <>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {product.requiresSize && (
          <div>
            <Label>Tamanho</Label>
            <Select
              value={form.getValues("size")}
              onValueChange={(v) => form.setValue("size", v)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SIZE_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div>
          <Label>Quantidade</Label>
          <Input
            type="number"
            min={1}
            max={effectiveMax}
            className="mt-1 w-24"
            {...form.register("quantity", { valueAsNumber: true })}
          />
          {form.formState.errors.quantity && (
            <p className="mt-1 text-sm text-red-600">
              {form.formState.errors.quantity.message}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full">
          {success ? "Adicionado ao carrinho ✓" : "Adicionar ao carrinho"}
        </Button>
      </form>

      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-8 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl max-h-full overflow-y-auto overflow-x-hidden">
            <h2 className="text-lg font-semibold text-rev-gray-900">
              Produto adicionado ao carrinho
            </h2>
            <p className="mt-2 text-sm text-rev-gray-600">
              O que você quer fazer agora?
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Link href="/checkout" className="flex-1">
                <Button className="w-full rounded-full" size="lg">
                  Finalizar compra
                </Button>
              </Link>
              <Link href="/produtos" className="flex-1">
                <Button variant="outline" className="w-full rounded-full" size="lg">
                  Continuar comprando
                </Button>
              </Link>
            </div>
            <button
              type="button"
              className="mt-4 w-full text-center text-sm text-rev-gray-500 hover:text-rev-gray-700"
              onClick={() => setSuccess(false)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
