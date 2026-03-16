"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutFormSchema, type CheckoutFormInput } from "@/lib/validations/checkout";
import { createOrderAction } from "@/actions/order.actions";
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
import { GC_OPTIONS } from "@/types";
import type { CartItem } from "@/types";

interface CheckoutFormProps {
  items: CartItem[];
  totalAmount: number;
  onSuccess: (result: {
    orderId?: string;
    protocol?: string;
    initPoint?: string;
  }) => void;
  onError: (message: string) => void;
}

export function CheckoutForm({
  items,
  totalAmount,
  onSuccess,
  onError,
}: CheckoutFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<CheckoutFormInput>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerName: "",
      email: "",
      whatsapp: "",
      gc: undefined,
      paymentMethod: undefined,
    },
  });

  async function onSubmit(data: CheckoutFormInput) {
    setLoading(true);
    try {
      const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
      const result = await createOrderAction(
        {
          customerName: data.customerName,
          email: data.email,
          whatsapp: data.whatsapp.replace(/\D/g, ""),
          gc: data.gc,
          paymentMethod: data.paymentMethod,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
          })),
        },
        baseUrl
      );
      if (result.success) {
        onSuccess(result);
      } else {
        onError(result.error ?? "Erro ao criar pedido.");
      }
    } catch (e) {
      onError("Erro ao processar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <Label htmlFor="customerName">Nome completo</Label>
        <Input
          id="customerName"
          className="mt-1"
          placeholder="Seu nome"
          {...form.register("customerName")}
        />
        {form.formState.errors.customerName && (
          <p className="mt-1 text-sm text-red-600">
            {form.formState.errors.customerName.message}
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          className="mt-1"
          placeholder="seuemail@exemplo.com"
          {...form.register("email")}
        />
        {form.formState.errors.email && (
          <p className="mt-1 text-sm text-red-600">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="whatsapp">WhatsApp</Label>
        <Input
          id="whatsapp"
          className="mt-1"
          placeholder="(00) 00000-0000"
          {...form.register("whatsapp")}
        />
        {form.formState.errors.whatsapp && (
          <p className="mt-1 text-sm text-red-600">
            {form.formState.errors.whatsapp.message}
          </p>
        )}
      </div>
      <div>
        <Label>Qual GC faz parte?</Label>
        <Select
          value={form.watch("gc")}
          onValueChange={(v) => form.setValue("gc", v as CheckoutFormInput["gc"])}
        >
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {GC_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {form.formState.errors.gc && (
          <p className="mt-1 text-sm text-red-600">
            {form.formState.errors.gc.message}
          </p>
        )}
      </div>
      <div>
        <Label>Forma de pagamento</Label>
        <Select
          value={form.watch("paymentMethod")}
          onValueChange={(v) =>
            form.setValue("paymentMethod", v as CheckoutFormInput["paymentMethod"])
          }
        >
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PIX">PIX</SelectItem>
            <SelectItem value="CREDIT_CARD">Cartão de crédito</SelectItem>
          </SelectContent>
        </Select>
        {form.formState.errors.paymentMethod && (
          <p className="mt-1 text-sm text-red-600">
            {form.formState.errors.paymentMethod.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? "Processando..." : "Confirmar e ir para pagamento"}
      </Button>
    </form>
  );
}
