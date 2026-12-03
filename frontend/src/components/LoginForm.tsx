"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { ApiError, api, mensagemDeErro } from "@/lib/api";
import { salvarToken, type Sessao } from "@/lib/auth";

export type ModoLogin = "entrar" | "cadastrar";

type Campo = "nome" | "email" | "senha";
type Erros = Partial<Record<Campo, string>>;

const SENHA_MIN = 6;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginFormProps {
  modo: ModoLogin;
  onTrocarModo: (modo: ModoLogin) => void;
  onEntrou: (sessao: Sessao) => void;
  onCancelar: () => void;
}

/** Formulário de login e de cadastro (POST /login e POST /usuarios). */
export function LoginForm({ modo, onTrocarModo, onEntrou, onCancelar }: LoginFormProps) {
  const cadastro = modo === "cadastrar";
  const [valores, setValores] = useState({ nome: "", email: "", senha: "" });
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function alterar(campo: Campo, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
    setErroGeral(null);
  }

  function validar(): Erros {
    const e: Erros = {};
    if (cadastro && valores.nome.trim() === "") e.nome = "Informe seu nome.";
    if (valores.email.trim() === "") e.email = "Informe o e-mail.";
    else if (cadastro && !EMAIL_REGEX.test(valores.email.trim())) e.email = "E-mail inválido.";
    if (valores.senha === "") e.senha = "Informe a senha.";
    else if (cadastro && valores.senha.length < SENHA_MIN) e.senha = `A senha deve ter ao menos ${SENHA_MIN} caracteres.`;
    return e;
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const encontrados = validar();
    if (Object.keys(encontrados).length > 0) {
      setErros(encontrados);
      const primeiro = Object.keys(encontrados)[0];
      evento.currentTarget.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }

    setEnviando(true);
    setErroGeral(null);
    try {
      const credenciais = { email: valores.email.trim(), senha: valores.senha };
      if (cadastro) {
        await api.cadastrarUsuario({ nome: valores.nome.trim(), ...credenciais });
      }
      // Depois do cadastro, entra direto com as mesmas credenciais.
      const { token } = await api.login(credenciais);
      const sessao = salvarToken(token);
      if (!sessao) throw new Error("token inválido");
      onEntrou(sessao);
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 409) {
        setErros({ email: "Este e-mail já está cadastrado. Use a opção Entrar." });
      } else if (erro instanceof ApiError && erro.detalhes.length > 0) {
        const daApi: Erros = {};
        for (const d of erro.detalhes) {
          if (d.campo === "nome" || d.campo === "email" || d.campo === "senha") daApi[d.campo] ??= capitalizar(d.mensagem);
        }
        setErros(daApi);
      } else if (erro instanceof ApiError) {
        // 401 "Credenciais inválidas" e demais erros da API.
        setErroGeral(erro.message);
      } else if (erro instanceof Error && erro.message === "token inválido") {
        setErroGeral("A API devolveu um token inesperado.");
      } else {
        setErroGeral(mensagemDeErro(erro));
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      {erroGeral && (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {erroGeral}
        </p>
      )}

      {cadastro && (
        <CampoTexto id="nome" rotulo="Nome" erro={erros.nome}>
          <input
            id="nome"
            name="nome"
            value={valores.nome}
            onChange={(e) => alterar("nome", e.target.value)}
            maxLength={100}
            autoComplete="name"
            autoFocus
            className={inputClasses(erros.nome)}
            {...ariaErro("nome", erros.nome)}
          />
        </CampoTexto>
      )}

      <CampoTexto id="email" rotulo="E-mail" erro={erros.email}>
        <input
          id="email"
          name="email"
          type="email"
          value={valores.email}
          onChange={(e) => alterar("email", e.target.value)}
          maxLength={150}
          autoComplete="email"
          autoFocus={!cadastro}
          placeholder="voce@email.com"
          className={inputClasses(erros.email)}
          {...ariaErro("email", erros.email)}
        />
      </CampoTexto>

      <CampoTexto id="senha" rotulo="Senha" erro={erros.senha}>
        <input
          id="senha"
          name="senha"
          type="password"
          value={valores.senha}
          onChange={(e) => alterar("senha", e.target.value)}
          autoComplete={cadastro ? "new-password" : "current-password"}
          placeholder={cadastro ? `Mínimo de ${SENHA_MIN} caracteres` : undefined}
          className={inputClasses(erros.senha)}
          {...ariaErro("senha", erros.senha)}
        />
      </CampoTexto>

      <div className="mt-1 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          disabled={enviando}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-card-hover disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-glow transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
        >
          {enviando ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : cadastro ? (
            <UserPlus className="size-4" aria-hidden="true" />
          ) : (
            <LogIn className="size-4" aria-hidden="true" />
          )}
          {cadastro ? "Criar conta" : "Entrar"}
        </button>
      </div>

      <p className="border-t border-border pt-4 text-center text-sm text-muted">
        {cadastro ? "Já tem conta? " : "Ainda não tem conta? "}
        <button
          type="button"
          onClick={() => onTrocarModo(cadastro ? "entrar" : "cadastrar")}
          disabled={enviando}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {cadastro ? "Entrar" : "Criar conta"}
        </button>
      </p>
    </form>
  );
}

function CampoTexto({ id, rotulo, erro, children }: { id: string; rotulo: string; erro?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo}
      </label>
      {children}
      {erro && (
        <p id={`${id}-erro`} className="text-xs text-danger">
          {erro}
        </p>
      )}
    </div>
  );
}

function inputClasses(erro?: string) {
  return `w-full rounded-lg border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted/70 transition-colors duration-150 focus:outline-none focus-visible:outline-2 ${
    erro ? "border-danger" : "border-border hover:border-muted/60"
  }`;
}

function ariaErro(id: string, erro?: string) {
  return { "aria-invalid": erro ? true : undefined, "aria-describedby": erro ? `${id}-erro` : undefined };
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1) + (texto.endsWith(".") ? "" : ".");
}
