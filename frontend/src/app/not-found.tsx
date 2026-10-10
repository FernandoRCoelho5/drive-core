import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <span className="rounded-full bg-primary/10 p-4 text-primary ring-1 ring-primary/25">
        <SearchX className="size-8" aria-hidden="true" />
      </span>
      <h1 className="font-display text-xl font-semibold">Página não encontrada</h1>
      <p className="text-sm text-muted">O veículo ou a página que você procura não existe ou foi removido.</p>
      <Link
        href="/veiculos"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-glow hover:opacity-90"
      >
        Ver todos os veículos
      </Link>
    </div>
  );
}
