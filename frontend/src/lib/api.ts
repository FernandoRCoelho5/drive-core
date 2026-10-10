// Camada única de acesso à API.
// - No servidor (Server Components) chama o backend diretamente via API_URL.
// - No navegador chama /api/..., que o next.config.ts reescreve para o backend.
import type { Enums, ErroApi, ErroDetalhe, Veiculo, VeiculoInput } from "@/types/veiculo";

export class ApiError extends Error {
  readonly status: number;
  readonly detalhes: ErroDetalhe[];

  constructor(status: number, mensagem: string, detalhes: ErroDetalhe[] = []) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.detalhes = detalhes;
  }
}

function montarUrl(caminho: string): string {
  if (typeof window === "undefined") {
    const base = (process.env.API_URL ?? "http://localhost:3000").replace(/\/+$/, "");
    return `${base}${caminho}`;
  }
  return `/api${caminho}`;
}

function eErroApi(valor: unknown): valor is ErroApi {
  return typeof valor === "object" && valor !== null && typeof (valor as ErroApi).erro === "string";
}

async function requisitar<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  const resposta = await fetch(montarUrl(caminho), {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  if (resposta.status === 204) {
    return undefined as T;
  }

  const corpo: unknown = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    if (eErroApi(corpo)) {
      throw new ApiError(resposta.status, corpo.erro, corpo.detalhes);
    }
    throw new ApiError(resposta.status, `Erro inesperado da API (HTTP ${resposta.status}).`);
  }

  return corpo as T;
}

export const api = {
  listarVeiculos: () => requisitar<Veiculo[]>("/veiculos"),

  buscarVeiculo: (id: number | string) =>
    requisitar<Veiculo>(`/veiculos/${encodeURIComponent(String(id))}`),

  criarVeiculo: (dados: Partial<VeiculoInput>) =>
    requisitar<Veiculo>("/veiculos", { method: "POST", body: JSON.stringify(dados) }),

  atualizarVeiculo: (id: number, dados: Partial<VeiculoInput>) =>
    requisitar<Veiculo>(`/veiculos/${id}`, { method: "PUT", body: JSON.stringify(dados) }),

  removerVeiculo: (id: number) => requisitar<void>(`/veiculos/${id}`, { method: "DELETE" }),

  listarEnums: () => requisitar<Enums>("/veiculos/meta/enums"),
};

/** Mensagem amigável para qualquer erro lançado pela camada de API. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError) return erro.message;
  return "Não foi possível conectar à API. Verifique se o backend está em execução.";
}
