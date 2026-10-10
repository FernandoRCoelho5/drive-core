import type { ReactNode } from "react";

export function PageHeader({ titulo, descricao, acoes }: { titulo: string; descricao?: string; acoes?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{titulo}</h1>
        {descricao && <p className="mt-1 text-sm text-muted">{descricao}</p>}
      </div>
      {acoes}
    </header>
  );
}

export function TabelaSkeleton({ linhas = 8 }: { linhas?: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4" aria-hidden="true">
      <div className="mb-4 h-9 w-full animate-pulse rounded-lg bg-border/50" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: linhas }, (_, i) => (
          <div key={i} className="h-8 animate-pulse rounded-md bg-border/35" />
        ))}
      </div>
    </div>
  );
}
