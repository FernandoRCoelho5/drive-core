"use client";

import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import type { Veiculo } from "@/types/veiculo";
import { useVeiculoActions } from "./VeiculoActions";

export function VeiculoDetalheAcoes({ veiculo }: { veiculo: Veiculo }) {
  const router = useRouter();
  const { abrirEdicao, confirmarExclusao } = useVeiculoActions();

  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => abrirEdicao(veiculo)}
        className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-card-hover"
      >
        <Pencil className="size-4" aria-hidden="true" /> Editar
      </button>
      <button
        type="button"
        onClick={() => confirmarExclusao([veiculo], { aoConcluir: () => router.push("/veiculos") })}
        className="inline-flex items-center gap-2 rounded-lg border border-danger/40 px-4 py-2 text-sm font-medium text-danger transition-colors duration-150 hover:bg-danger/10"
      >
        <Trash2 className="size-4" aria-hidden="true" /> Excluir
      </button>
    </div>
  );
}
