"use client";

// Provider de autenticação: expõe o usuário logado (lido do JWT salvo no
// navegador), o modal de login/cadastro e a função exigirLogin, usada antes
// de qualquer ação que altere veículos.
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { assinarSessao, encerrarSessao, obterSessao, type Sessao, type UsuarioSessao } from "@/lib/auth";
import { LoginForm, type ModoLogin } from "./LoginForm";
import { Modal } from "./Modal";
import { useToast } from "./Toaster";

interface AuthApi {
  usuario: UsuarioSessao | null;
  /** Executa a ação se houver sessão; senão abre o login e executa a ação depois de entrar. */
  exigirLogin: (acao?: () => void) => void;
  abrirLogin: (modo?: ModoLogin) => void;
  sair: () => void;
}

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  // No servidor não há sessão (o token vive no localStorage do navegador).
  const sessao = useSyncExternalStore(assinarSessao, obterSessao, () => null);

  const [modal, setModal] = useState<{ aberto: boolean; modo: ModoLogin; aviso?: string }>({
    aberto: false,
    modo: "entrar",
  });
  const acaoPendente = useRef<(() => void) | null>(null);

  const abrirLogin = useCallback((modo: ModoLogin = "entrar") => {
    acaoPendente.current = null;
    setModal({ aberto: true, modo });
  }, []);

  const exigirLogin = useCallback((acao?: () => void) => {
    if (obterSessao()) {
      acao?.();
      return;
    }
    acaoPendente.current = acao ?? null;
    setModal({ aberto: true, modo: "entrar", aviso: "Entre na sua conta para cadastrar, editar ou excluir veículos." });
  }, []);

  const sair = useCallback(() => {
    encerrarSessao();
    toast.sucesso("Você saiu da sua conta.");
  }, [toast]);

  const valor = useMemo<AuthApi>(
    () => ({ usuario: sessao?.usuario ?? null, exigirLogin, abrirLogin, sair }),
    [sessao, exigirLogin, abrirLogin, sair],
  );

  function fechar() {
    acaoPendente.current = null;
    setModal((m) => ({ ...m, aberto: false }));
  }

  function aoEntrar(nova: Sessao) {
    setModal((m) => ({ ...m, aberto: false }));
    toast.sucesso(`Olá, ${nova.usuario.nome.split(" ")[0]}! Login realizado.`);
    const acao = acaoPendente.current;
    acaoPendente.current = null;
    acao?.();
  }

  return (
    <AuthContext.Provider value={valor}>
      {children}
      <Modal
        aberto={modal.aberto}
        onFechar={fechar}
        largura="sm"
        titulo={modal.modo === "entrar" ? "Entrar no DriveCore" : "Criar conta"}
        descricao={
          modal.aviso ??
          (modal.modo === "entrar"
            ? "Use seu e-mail e senha para gerenciar os veículos."
            : "Cadastre-se para gerenciar os veículos.")
        }
      >
        <LoginForm
          key={modal.modo}
          modo={modal.modo}
          onTrocarModo={(modo) => setModal((m) => ({ ...m, modo }))}
          onEntrou={aoEntrar}
          onCancelar={fechar}
        />
      </Modal>
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return ctx;
}
