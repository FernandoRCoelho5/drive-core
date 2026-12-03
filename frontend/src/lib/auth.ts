// Sessão do usuário no navegador: guarda o JWT recebido em POST /login no
// localStorage e expõe os dados do payload (id, nome, level, exp).
// O token só é enviado nas requisições que alteram veículos (POST, PUT, DELETE).

export const SESSAO_STORAGE_KEY = "drivecore-token";
const EVENTO_SESSAO = "drivecore:sessao";

export interface UsuarioSessao {
  id: number;
  nome: string;
  level: number;
}

export interface Sessao {
  token: string;
  usuario: UsuarioSessao;
  /** Expiração do token em milissegundos (epoch). */
  expiraEm: number;
}

/** Lê o payload do JWT (sem validar a assinatura: quem valida é a API). */
function decodificarPayload(token: string): Record<string, unknown> | null {
  const partes = token.split(".");
  if (partes.length !== 3) return null;
  try {
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = new TextDecoder().decode(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
    const payload: unknown = JSON.parse(json);
    return typeof payload === "object" && payload !== null ? (payload as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function montarSessao(token: string): Sessao | null {
  const p = decodificarPayload(token);
  if (!p || typeof p.id !== "number" || typeof p.nome !== "string" || typeof p.exp !== "number") return null;
  return {
    token,
    usuario: { id: p.id, nome: p.nome, level: typeof p.level === "number" ? p.level : 1 },
    expiraEm: p.exp * 1000,
  };
}

function lerToken(): string | null {
  try {
    return localStorage.getItem(SESSAO_STORAGE_KEY);
  } catch {
    return null;
  }
}

// Cache para o useSyncExternalStore: o mesmo token devolve o mesmo objeto.
let cache: { token: string | null; sessao: Sessao | null } = { token: null, sessao: null };

/** Sessão atual, ou null se não houver token válido e dentro da validade. */
export function obterSessao(): Sessao | null {
  const token = lerToken();
  if (token !== cache.token) {
    cache = { token, sessao: token ? montarSessao(token) : null };
  }
  const { sessao } = cache;
  if (sessao && sessao.expiraEm <= Date.now()) return null;
  return sessao;
}

/** Token pronto para o cabeçalho Authorization, ou null. */
export function obterToken(): string | null {
  return obterSessao()?.token ?? null;
}

function avisarMudanca() {
  window.dispatchEvent(new Event(EVENTO_SESSAO));
}

export function salvarToken(token: string): Sessao | null {
  const sessao = montarSessao(token);
  if (!sessao) return null;
  try {
    localStorage.setItem(SESSAO_STORAGE_KEY, token);
  } catch {
    // localStorage indisponível: a sessão não sobrevive a um recarregamento.
    cache = { token, sessao };
  }
  avisarMudanca();
  return sessao;
}

export function encerrarSessao() {
  try {
    localStorage.removeItem(SESSAO_STORAGE_KEY);
  } catch {
    // nada a fazer
  }
  cache = { token: null, sessao: null };
  avisarMudanca();
}

/** Assinatura para o useSyncExternalStore (inclui login/logout em outras abas). */
export function assinarSessao(callback: () => void) {
  const aoMudarStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === SESSAO_STORAGE_KEY) callback();
  };
  window.addEventListener(EVENTO_SESSAO, callback);
  window.addEventListener("storage", aoMudarStorage);
  return () => {
    window.removeEventListener(EVENTO_SESSAO, callback);
    window.removeEventListener("storage", aoMudarStorage);
  };
}
