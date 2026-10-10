import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/Badge";
import { VeiculoDetalheAcoes } from "@/components/VeiculoDetalheAcoes";
import { ApiError, api } from "@/lib/api";
import { formatarBRL, formatarEnum, formatarKm, formatarKwh } from "@/lib/format";
import type { Veiculo } from "@/types/veiculo";

export const metadata: Metadata = { title: "Detalhes do veículo" };

export default function VeiculoPage({ params }: PageProps<"/veiculos/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/veiculos"
        className="inline-flex w-fit items-center gap-1.5 rounded text-sm text-muted transition-colors duration-150 hover:text-text"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Voltar para veículos
      </Link>
      <Suspense fallback={<DetalheSkeleton />}>
        <DetalheVeiculo params={params} />
      </Suspense>
    </div>
  );
}

async function buscar(id: string): Promise<Veiculo> {
  // ids que a API rejeitaria com 400 também são tratados como "não encontrado".
  if (!/^\d+$/.test(id)) notFound();
  try {
    return await api.buscarVeiculo(id);
  } catch (erro) {
    if (erro instanceof ApiError && (erro.status === 404 || erro.status === 400)) notFound();
    throw erro;
  }
}

async function DetalheVeiculo({ params }: Pick<PageProps<"/veiculos/[id]">, "params">) {
  const { id } = await params;
  const v = await buscar(id);

  const campos: Array<{ rotulo: string; valor: ReactNode }> = [
    { rotulo: "Id", valor: `#${v.id}` },
    { rotulo: "Modelo", valor: v.modelo },
    { rotulo: "Tipo de propulsão", valor: <Badge valor={v.tipo_propulsao} /> },
    { rotulo: "Ano do modelo", valor: v.ano_modelo },
    { rotulo: "Autonomia", valor: formatarKm(v.autonomia_km) },
    { rotulo: "Capacidade da bateria", valor: formatarKwh(v.capacidade_bateria_kwh) },
    { rotulo: "Preço base", valor: formatarBRL(v.preco_base) },
    { rotulo: "Status de produção", valor: <Badge valor={v.status_producao} /> },
  ];

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-muted">
            Veículo #{v.id} · {formatarEnum(v.tipo_propulsao)}
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight break-words sm:text-3xl">{v.modelo}</h1>
        </div>
        <VeiculoDetalheAcoes veiculo={v} />
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-5 shadow-soft lg:col-span-2" aria-labelledby="ficha-tecnica">
          <h2 id="ficha-tecnica" className="font-display text-base font-semibold">
            Ficha técnica
          </h2>
          <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {campos.map(({ rotulo, valor }) => (
              <div key={rotulo} className="flex flex-col gap-1 border-b border-border/70 pb-3">
                <dt className="text-xs tracking-wide text-muted uppercase">{rotulo}</dt>
                <dd className="tabular text-sm font-medium">{valor}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside className="flex flex-col gap-2 self-start rounded-xl border border-primary/30 bg-gradient-to-br from-primary/15 to-card p-5 shadow-soft">
          <p className="text-sm text-muted">Preço base</p>
          <p className="tabular font-display text-3xl font-semibold tracking-tight">{formatarBRL(v.preco_base)}</p>
          <p className="text-xs text-muted">Valor de tabela do modelo {v.ano_modelo}.</p>
        </aside>
      </div>
    </article>
  );
}

function DetalheSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Carregando veículo">
      <div className="h-14 w-72 animate-pulse rounded-lg bg-border/50" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-xl border border-border bg-card lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    </div>
  );
}
