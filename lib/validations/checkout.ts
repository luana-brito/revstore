import { z } from "zod";
import { GC_OPTIONS, SIZE_OPTIONS } from "@/types";

const gcValues = GC_OPTIONS.map((o) => o.value);

export const checkoutFormSchema = z.object({
  customerName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  email: z.string().email("E-mail inválido"),
  whatsapp: z
    .string()
    .min(10, "WhatsApp inválido")
    .regex(/^[\d\s\-\(\)]+$/, "Use apenas números no WhatsApp"),
  gc: z.enum(gcValues as [string, ...string[]], {
    required_error: "Selecione seu GC",
  }),
  paymentMethod: z.enum(["PIX", "CREDIT_CARD"], {
    required_error: "Selecione a forma de pagamento",
  }),
});

export const cartItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().min(1),
  size: z.enum(SIZE_OPTIONS as unknown as [string, ...string[]]),
});

export type CheckoutFormInput = z.infer<typeof checkoutFormSchema>;
