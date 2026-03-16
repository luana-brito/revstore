import { Suspense } from "react";
import { ConfirmacaoContent } from "./confirmacao-content";

export default function ConfirmacaoPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-16 text-center">Carregando...</div>}>
      <ConfirmacaoContent />
    </Suspense>
  );
}
