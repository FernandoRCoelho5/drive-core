import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, TabelaSkeleton } from "@/components/PageHeader";
import { VeiculosPanel } from "@/components/VeiculosPanel";
import { api } from "@/lib/api";
import { filtrosDaUrl, filtrosParaQuery } from "@/lib/filtros";

export const metadata: Metadata = { title: "Veículos" };

export default function VeiculosPage({ searchParams }: PageProps<"/veiculos">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader titulo="Veículos" descricao="Consulte, filtre e gerencie todos os veículos cadastrados." />
      <Suspense fallback={<TabelaSkeleton linhas={10} />}>
        <ListaVeiculos searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ListaVeiculos({ searchParams }: Pick<PageProps<"/veiculos">, "searchParams">) {
  const filtros = filtrosDaUrl(await searchParams);
  // Lista e enums buscados em paralelo, no servidor.
  const [veiculos, enums] = await Promise.all([api.listarVeiculos(), api.listarEnums()]);

  // A key remonta o painel quando a URL muda por navegação (ex.: busca global da topbar).
  return <VeiculosPanel key={filtrosParaQuery(filtros)} veiculos={veiculos} enums={enums} filtrosIniciais={filtros} />;
}
