"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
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
import { Card, CardContent } from "@/components/ui/card";

interface ProductFormData {
  name: string;
  slug: string;
  description: string;
  price: string;
  imageUrl: string;
  productType: "READY_STOCK" | "MADE_TO_ORDER";
  stock: string;
  requiresSize: string;
  active: string;
  note: string;
  orderSalesDeadline: string;
}

interface ProductEditFormProps {
  product?: {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    imageUrl: string;
    productType: string;
    stock: number;
    requiresSize: boolean;
    active: boolean;
    note: string;
    orderSalesDeadline: string;
  };
}

export function ProductEditForm({ product }: ProductEditFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isNew = !product;

  const form = useForm<ProductFormData>({
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: String(product.price),
          imageUrl: product.imageUrl,
          productType: product.productType as "READY_STOCK" | "MADE_TO_ORDER",
          stock: String(product.stock),
          requiresSize: product.requiresSize ? "true" : "false",
          active: product.active ? "true" : "false",
          note: product.note,
          orderSalesDeadline: product.orderSalesDeadline,
        }
      : {
          name: "",
          slug: "",
          description: "",
          price: "",
          imageUrl: "",
          productType: "MADE_TO_ORDER",
          stock: "0",
          requiresSize: "true",
          active: "true",
          note: "",
          orderSalesDeadline: "",
        },
  });

  const productType = form.watch("productType");

  async function onSubmit(data: ProductFormData) {
    setLoading(true);
    try {
      const payload = {
        name: data.name,
        slug: data.slug || data.name.toLowerCase().replace(/\s+/g, "-"),
        description: data.description || null,
        price: parseFloat(data.price) || 0,
        imageUrl: data.imageUrl || null,
        productType: data.productType,
        stock: data.productType === "READY_STOCK" ? parseInt(data.stock, 10) || 0 : 0,
        requiresSize: data.requiresSize === "true",
        active: data.active === "true",
        note: data.note || null,
        orderSalesDeadline: data.orderSalesDeadline
          ? new Date(data.orderSalesDeadline).toISOString()
          : null,
      };
      const url = product
        ? `/api/admin/products/${product.id}`
        : "/api/admin/products";
      const method = product ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        router.push("/admin/produtos");
        router.refresh();
      } else {
        const json = await res.json();
        alert(json.error ?? "Erro ao salvar.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Nome</Label>
              <Input className="mt-1" {...form.register("name", { required: true })} />
            </div>
            <div>
              <Label>Slug (URL)</Label>
              <Input
                className="mt-1"
                placeholder="nome-do-produto"
                {...form.register("slug")}
              />
            </div>
          </div>
          <div>
            <Label>Descrição</Label>
            <textarea
              className="mt-1 w-full rounded-lg border border-rev-gray-300 px-3 py-2 text-sm"
              rows={3}
              {...form.register("description")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Preço (R$)</Label>
              <Input
                type="number"
                step="0.01"
                className="mt-1"
                {...form.register("price", { required: true })}
              />
            </div>
            <div>
              <Label>URL da imagem</Label>
              <Input className="mt-1" {...form.register("imageUrl")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Tipo</Label>
              <Select
                value={form.watch("productType")}
                onValueChange={(v) =>
                  form.setValue("productType", v as "READY_STOCK" | "MADE_TO_ORDER")
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MADE_TO_ORDER">Por encomenda</SelectItem>
                  <SelectItem value="READY_STOCK">Pronta entrega</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {productType === "READY_STOCK" && (
              <div>
                <Label>Estoque</Label>
                <Input
                  type="number"
                  min={0}
                  className="mt-1"
                  {...form.register("stock")}
                />
              </div>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Exige tamanho?</Label>
              <Select
                value={form.watch("requiresSize")}
                onValueChange={(v) => form.setValue("requiresSize", v)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Sim</SelectItem>
                  <SelectItem value="false">Não</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Ativo</Label>
              <Select
                value={form.watch("active")}
                onValueChange={(v) => form.setValue("active", v)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Sim</SelectItem>
                  <SelectItem value="false">Não</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {productType === "MADE_TO_ORDER" && (
            <div>
              <Label>Data limite vendas (encomenda)</Label>
              <Input
                type="datetime-local"
                className="mt-1"
                {...form.register("orderSalesDeadline")}
              />
            </div>
          )}
          <div>
            <Label>Observação (ex: &quot;Este modelo não é oversized&quot;)</Label>
            <Input className="mt-1" {...form.register("note")} />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Salvando..." : isNew ? "Criar produto" : "Salvar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
