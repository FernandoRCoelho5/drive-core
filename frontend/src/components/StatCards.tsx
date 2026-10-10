import { Banknote, Car, Factory, type LucideIcon } from "lucide-react";
import { formatarBRL, formatarInteiro } from "@/lib/format";
import type { Veiculo } from "@/types/veiculo";

export function calcularResumo(veiculos: Veiculo[]) {
  const total = veiculos.length;
  const mediaPreco = total > 0 ? veiculos.reduce((soma, v) => soma + v.preco_base, 0) / total : null;
  const emProducao = veiculos.filter((v) => v.status_producao === "em_producao").length;
  return { total, mediaPreco, emProducao };
}

export function StatCards({ veiculos }: { veiculos: Veiculo[] }) {
  const { total, mediaPreco, emProducao } = calcularResumo(veiculos);
  return (
    <section aria-label="Resumo" className="grid gap-4 sm:grid-cols-3">
      <StatCard rotulo="Total de Veículos" valor={formatarInteiro(total)} icone={Car} />
      <StatCard rotulo="Média de Preço (BRL)" valor={formatarBRL(mediaPreco)} icone={Banknote} />
      <StatCard rotulo="Em Produção" valor={formatarInteiro(emProducao)} icone={Factory} />
    </section>
  );
}

function StatCard({ rotulo, valor, icone: Icone }: { rotulo: string; valor: string; icone: LucideIcon }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted">{rotulo}</p>
        <span className="rounded-lg bg-primary/10 p-2 text-primary ring-1 ring-primary/20">
          <Icone className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="tabular mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{valor}</p>
    </div>
  );
}

export function StatCardsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-[118px] animate-pulse rounded-xl border border-border bg-card" />
      ))}
    </div>
  );
}
