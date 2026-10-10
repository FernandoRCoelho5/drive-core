"use client";

import { Loader2, Trash2 } from "lucide-react";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  processando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmDialog({
  aberto,
  titulo,
  mensagem,
  textoConfirmar = "Excluir",
  processando = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  return (
    <Modal aberto={aberto} onFechar={processando ? () => {} : onCancelar} titulo={titulo} largura="sm">
      <p className="text-sm text-muted">{mensagem}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          disabled={processando}
          // O foco inicial vai para "Cancelar", a ação segura.
          autoFocus
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-card-hover disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirmar}
          disabled={processando}
          className="inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
        >
          {processando ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
          {textoConfirmar}
        </button>
      </div>
    </Modal>
  );
}
