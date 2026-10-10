"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  descricao?: string;
  children: ReactNode;
  largura?: "sm" | "lg";
}

/**
 * Modal acessível sobre o <dialog> nativo: showModal() torna o restante da
 * página inerte (o foco fica preso no diálogo) e Esc fecha.
 */
export function Modal({ aberto, onFechar, titulo, descricao, children, largura = "lg" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const descricaoId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (aberto && !dialog.open) dialog.showModal();
    if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      aria-describedby={descricao ? descricaoId : undefined}
      onCancel={(e) => {
        // Esc: deixamos o estado do React decidir o fechamento.
        e.preventDefault();
        onFechar();
      }}
      onClick={(e) => {
        // Clique no backdrop (fora do conteúdo) fecha o modal.
        if (e.target === e.currentTarget) onFechar();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${largura === "sm" ? "max-w-md" : "max-w-2xl"} rounded-2xl border border-border bg-card p-0 text-text shadow-soft`}
    >
      {aberto && (
        <div className="flex max-h-[85dvh] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
            <div>
              <h2 id={tituloId} className="font-display text-lg font-semibold">
                {titulo}
              </h2>
              {descricao && (
                <p id={descricaoId} className="mt-0.5 text-sm text-muted">
                  {descricao}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onFechar}
              className="rounded-lg p-1.5 text-muted transition-colors duration-150 hover:bg-card-hover hover:text-text"
              aria-label="Fechar"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
