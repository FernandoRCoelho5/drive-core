// Filtros, busca, ordenação e paginação da listagem, refletidos na URL
// (searchParams). Usado no servidor (leitura inicial) e no cliente.

export const COLUNAS_ORDENAVEIS = [
  "id",
  "modelo",
  "tipo_propulsao",
  "ano_modelo",
  "autonomia_km",
  "capacidade_bateria_kwh",
  "preco_base",
  "status_producao",
] as const;
export type ColunaOrdenavel = (typeof COLUNAS_ORDENAVEIS)[number];
export const OPCOES_POR_PAGINA = [10, 20, 50] as const;

export interface Filtros {
  q: string;
  tipo: string;
  status: string;
  ordem: ColunaOrdenavel;
  dir: "asc" | "desc";
  porPagina: number;
  pagina: number;
}

export const FILTROS_PADRAO: Filtros = { q: "", tipo: "", status: "", ordem: "id", dir: "asc", porPagina: 10, pagina: 1 };

type SearchParams = Record<string, string | string[] | undefined>;

/** Lê os filtros a partir dos searchParams da página (Server Component). */
export function filtrosDaUrl(sp: SearchParams): Filtros {
  const texto = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const ordem = COLUNAS_ORDENAVEIS.find((c) => c === texto("ordem")) ?? FILTROS_PADRAO.ordem;
  const porPagina = OPCOES_POR_PAGINA.find((n) => String(n) === texto("porPagina")) ?? FILTROS_PADRAO.porPagina;
  const pagina = Math.max(1, Number.parseInt(texto("pagina"), 10) || 1);
  return {
    q: texto("q"),
    tipo: texto("tipo"),
    status: texto("status"),
    ordem,
    dir: texto("dir") === "desc" ? "desc" : "asc",
    porPagina,
    pagina,
  };
}

export function filtrosParaQuery(f: Filtros): string {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.tipo) params.set("tipo", f.tipo);
  if (f.status) params.set("status", f.status);
  if (f.ordem !== FILTROS_PADRAO.ordem || f.dir !== FILTROS_PADRAO.dir) {
    params.set("ordem", f.ordem);
    params.set("dir", f.dir);
  }
  if (f.porPagina !== FILTROS_PADRAO.porPagina) params.set("porPagina", String(f.porPagina));
  if (f.pagina > 1) params.set("pagina", String(f.pagina));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
