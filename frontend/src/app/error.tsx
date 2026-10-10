"use client";

import { RefreshCw, ServerCrash } from "lucide-react";

// Erros inesperados ao renderizar a rota (ex.: backend fora do ar).
export default function Erro({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <span className="rounded-full bg-danger/10 p-4 text-danger ring-1 ring-danger/30">
        <ServerCrash className="size-8" aria-hidden="true" />
      </span>
      <h1 className="font-display text-xl font-semibold">Não foi possível carregar os dados</h1>
      <p className="text-sm text-muted">
        Houve uma falha de conexão com a API de veículos. Verifique se o backend está em execução e tente novamente.
      </p>
      {error.digest && <p className="font-mono text-xs text-muted">Código: {error.digest}</p>}
      <button
        type="button"
        onClick={() => retry()}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-glow hover:opacity-90"
      >
        <RefreshCw className="size-4" aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}
