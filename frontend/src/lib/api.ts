// Camada única de acesso à API.
// - No servidor (Server Components) chama o backend diretamente via API_URL.
// - No navegador chama /api/..., que o next.config.ts reescreve para o backend.
// - As requisições que alteram veículos enviam o JWT da sessão (Authorization: Bearer).
import type {
  CadastroUsuarioInput,
  Enums,
  ErroApi,
  ErroDetalhe,
  LoginInput,
  LoginResposta,
  Usuario,
  Veiculo,
  VeiculoInput,
} from "@/types/veiculo";
import { encerrarSessao, obterToken } from "./auth";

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

/** Erro 401 em uma rota protegida: a sessão foi encerrada e é preciso entrar de novo. */
export function eErroDeSessao(erro: unknown): boolean {
  return erro instanceof ApiError && erro.status === 401;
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

interface Opcoes extends RequestInit {
  /** true nas rotas protegidas: envia o token e trata 401 como sessão expirada. */
  autenticado?: boolean;
}

async function requisitar<T>(caminho: string, { autenticado = false, ...init }: Opcoes = {}): Promise<T> {
  const token = autenticado ? obterToken() : null;

  const resposta = await fetch(montarUrl(caminho), {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (resposta.status === 204) {
    return undefined as T;
  }

  const corpo: unknown = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    if (autenticado && resposta.status === 401) {
      // Token ausente, inválido ou expirado: descarta a sessão local.
      encerrarSessao();
      throw new ApiError(401, "Sua sessão expirou ou não é válida. Entre novamente para continuar.");
    }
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
    requisitar<Veiculo>("/veiculos", { method: "POST", body: JSON.stringify(dados), autenticado: true }),

  atualizarVeiculo: (id: number, dados: Partial<VeiculoInput>) =>
    requisitar<Veiculo>(`/veiculos/${id}`, { method: "PUT", body: JSON.stringify(dados), autenticado: true }),

  removerVeiculo: (id: number) =>
    requisitar<void>(`/veiculos/${id}`, { method: "DELETE", autenticado: true }),

  listarEnums: () => requisitar<Enums>("/veiculos/meta/enums"),

  cadastrarUsuario: (dados: CadastroUsuarioInput) =>
    requisitar<Usuario>("/usuarios", { method: "POST", body: JSON.stringify(dados) }),

  login: (dados: LoginInput) =>
    requisitar<LoginResposta>("/login", { method: "POST", body: JSON.stringify(dados) }),
};

/** Mensagem amigável para qualquer erro lançado pela camada de API. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof ApiError) return erro.message;
  return "Não foi possível conectar à API. Verifique se o backend está em execução.";
}
