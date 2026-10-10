import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader, TabelaSkeleton } from "@/components/PageHeader";
import { StatCards, StatCardsSkeleton } from "@/components/StatCards";
import { VeiculosPanel } from "@/components/VeiculosPanel";
import { api } from "@/lib/api";

const QTD_RECENTES = 8;

// Dashboard: cartões de resumo + últimos veículos cadastrados.
export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader titulo="DriveCore" descricao="Visão geral da frota de veículos da montadora." />
      <Suspense
        fallback={
          <div className="flex flex-col gap-6" role="status" aria-label="Carregando dados">
            <StatCardsSkeleton />
            <TabelaSkeleton />
          </div>
        }
      >
        <DashboardDados />
      </Suspense>
    </div>
  );
}

// Busca no servidor a cada requisição (dados sempre atualizados).
async function DashboardDados() {
  const veiculos = await api.listarVeiculos();
  const recentes = [...veiculos].sort((a, b) => b.id - a.id).slice(0, QTD_RECENTES);

  return (
    <>
      <StatCards veiculos={veiculos} />
      <section aria-labelledby="titulo-recentes" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="titulo-recentes" className="font-display text-lg font-semibold">
            Veículos recentes
          </h2>
          <Link
            href="/veiculos"
            className="inline-flex items-center gap-1 rounded text-sm font-medium text-primary hover:underline"
          >
            Ver todos <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <VeiculosPanel veiculos={recentes} variante="recentes" />
      </section>
    </>
  );
}
