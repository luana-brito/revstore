import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-rev-gray-200 bg-rev-gray-900 text-rev-gray-300">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm">
            © {new Date().getFullYear()} REV Store. Todos os direitos reservados.
          </p>
          <div className="flex gap-6">
            <Link href="/produtos" className="text-sm hover:text-rev-orange">
              Produtos
            </Link>
            <Link href="/consultar-pedido" className="text-sm hover:text-rev-orange">
              Consultar pedido
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
