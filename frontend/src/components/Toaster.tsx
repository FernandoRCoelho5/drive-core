"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";

type ToastTipo = "sucesso" | "erro";

interface Toast {
  id: number;
  tipo: ToastTipo;
  mensagem: string;
}

interface ToastApi {
  sucesso: (mensagem: string) => void;
  erro: (mensagem: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const DURACAO_MS = 4500;
let proximoId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remover = useCallback((id: number) => {
    setToasts((atuais) => atuais.filter((t) => t.id !== id));
  }, []);

  const adicionar = useCallback(
    (tipo: ToastTipo, mensagem: string) => {
      const id = proximoId++;
      setToasts((atuais) => [...atuais.slice(-3), { id, tipo, mensagem }]);
      window.setTimeout(() => remover(id), DURACAO_MS);
    },
    [remover],
  );

  const api = useMemo<ToastApi>(
    () => ({
      sucesso: (m) => adicionar("sucesso", m),
      erro: (m) => adicionar("erro", m),
    }),
    [adicionar],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-60 flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
      >
        {toasts.map((t) => {
          const Icone = t.tipo === "sucesso" ? CheckCircle2 : AlertTriangle;
          const cor = t.tipo === "sucesso" ? "text-success" : "text-danger";
          return (
            <div
              key={t.id}
              role={t.tipo === "erro" ? "alert" : "status"}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm shadow-soft"
            >
              <Icone className={`mt-0.5 size-4 shrink-0 ${cor}`} aria-hidden="true" />
              <p className="flex-1 text-text">{t.mensagem}</p>
              <button
                type="button"
                onClick={() => remover(t.id)}
                className="rounded text-muted transition-colors duration-150 hover:text-text"
                aria-label="Fechar notificação"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast deve ser usado dentro de <ToastProvider>.");
  return ctx;
}
