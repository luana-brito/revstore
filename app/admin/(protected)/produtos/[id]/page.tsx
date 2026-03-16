import { notFound } from "next/navigation";
import Link from "next/link";
import { findProductById } from "@/repositories/product.repository";
import { Button } from "@/components/ui/button";
import { ProductEditForm } from "@/components/admin/product-edit-form";

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function AdminProdutoEditPage({ params }: { params: Params }) {
  const { id } = await params;
  const product = await findProductById(id);
  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/produtos" className="text-sm text-rev-orange hover:underline">
        ← Voltar aos produtos
      </Link>
      <h1 className="mt-4 mb-8 text-2xl font-bold">Editar: {product.name}</h1>
      <ProductEditForm
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description ?? "",
          price: Number(product.price),
          imageUrl: product.imageUrl ?? "",
          productType: product.productType,
          stock: product.stock,
          requiresSize: product.requiresSize,
          active: product.active,
          note: product.note ?? "",
          orderSalesDeadline: product.orderSalesDeadline?.toISOString().slice(0, 16) ?? "",
        }}
      />
    </div>
  );
}
