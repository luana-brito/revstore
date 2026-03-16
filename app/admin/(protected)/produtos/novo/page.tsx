import Link from "next/link";
import { ProductEditForm } from "@/components/admin/product-edit-form";

export default function AdminProdutoNovoPage() {
  return (
    <div>
      <Link href="/admin/produtos" className="text-sm text-rev-orange hover:underline">
        ← Voltar aos produtos
      </Link>
      <h1 className="mt-4 mb-8 text-2xl font-bold">Novo produto</h1>
      <ProductEditForm />
    </div>
  );
}
