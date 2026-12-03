"use client";

// Provider com as ações de veículo compartilhadas pela aplicação:
// abrir o modal de cadastro/edição e confirmar exclusões. Assim o botão
// "Novo Veículo" da topbar e as linhas da tabela usam o mesmo modal.
// Todas as ações exigem login: sem sessão, o modal de login abre antes.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { api, eErroDeSessao, mensagemDeErro } from "@/lib/api";
import type { Enums, Veiculo } from "@/types/veiculo";
import { useAuth } from "./AuthProvider";
import { ConfirmDialog } from "./ConfirmDialog";
import { Modal } from "./Modal";
import { useToast } from "./Toaster";
import { VeiculoForm } from "./VeiculoForm";

interface OpcoesExclusao {
  aoConcluir?: () => void;
}

interface VeiculoActionsApi {
  abrirCadastro: () => void;
  abrirEdicao: (veiculo: Veiculo) => void;
  confirmarExclusao: (veiculos: Veiculo[], opcoes?: OpcoesExclusao) => void;
}

type EstadoForm = { modo: "fechado" } | { modo: "criar" } | { modo: "editar"; veiculo: Veiculo };
type EstadoEnums = { tipo: "inicial" } | { tipo: "carregando" } | { tipo: "ok"; enums: Enums } | { tipo: "erro"; mensagem: string };

const VeiculoActionsContext = createContext<VeiculoActionsApi | null>(null);

export function VeiculoActionsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const toast = useToast();
  const { exigirLogin } = useAuth();

  const [form, setForm] = useState<EstadoForm>({ modo: "fechado" });
  const [enums, setEnums] = useState<EstadoEnums>({ tipo: "inicial" });
  const [exclusao, setExclusao] = useState<{ veiculos: Veiculo[]; opcoes?: OpcoesExclusao } | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  // Os enums são carregados sob demanda, na primeira abertura do formulário.
  const carregarEnums = useCallback(async () => {
    setEnums({ tipo: "carregando" });
    try {
      setEnums({ tipo: "ok", enums: await api.listarEnums() });
    } catch (erro) {
      setEnums({ tipo: "erro", mensagem: mensagemDeErro(erro) });
    }
  }, []);

  const abrir = useCallback(
    (estado: EstadoForm) => {
      setForm(estado);
      if (enums.tipo === "inicial" || enums.tipo === "erro") void carregarEnums();
    },
    [enums.tipo, carregarEnums],
  );

  const acoes = useMemo<VeiculoActionsApi>(
    () => ({
      abrirCadastro: () => exigirLogin(() => abrir({ modo: "criar" })),
      abrirEdicao: (veiculo) => exigirLogin(() => abrir({ modo: "editar", veiculo })),
      confirmarExclusao: (veiculos, opcoes) => {
        if (veiculos.length > 0) exigirLogin(() => setExclusao({ veiculos, opcoes }));
      },
    }),
    [abrir, exigirLogin],
  );

  const fecharForm = () => setForm({ modo: "fechado" });

  async function excluir() {
    if (!exclusao) return;
    setExcluindo(true);
    let removidos = 0;
    try {
      for (const v of exclusao.veiculos) {
        await api.removerVeiculo(v.id);
        removidos++;
      }
      toast.sucesso(
        removidos === 1 ? `Veículo "${exclusao.veiculos[0].modelo}" excluído.` : `${removidos} veículos excluídos.`,
      );
    } catch (erro) {
      toast.erro(mensagemDeErro(erro));
      if (eErroDeSessao(erro)) {
        // Sessão expirada: pede login e reabre a confirmação com o que faltou excluir.
        const restantes = exclusao.veiculos.slice(removidos);
        const opcoes = exclusao.opcoes;
        exigirLogin(() => setExclusao({ veiculos: restantes, opcoes }));
      }
    } finally {
      setExcluindo(false);
      setExclusao(null);
    }
    // Quem pediu a exclusão pode navegar (ex.: página de detalhes volta à listagem);
    // caso contrário, os Server Components da rota atual são recarregados.
    const aoConcluir = exclusao.opcoes?.aoConcluir;
    if (removidos === exclusao.veiculos.length && aoConcluir) aoConcluir();
    else router.refresh();
  }

  const editando = form.modo === "editar" ? form.veiculo : undefined;
  const qtdExclusao = exclusao?.veiculos.length ?? 0;

  return (
    <VeiculoActionsContext.Provider value={acoes}>
      {children}

      <Modal
        aberto={form.modo !== "fechado"}
        onFechar={fecharForm}
        titulo={editando ? "Editar veículo" : "Novo veículo"}
        descricao={editando ? `${editando.modelo} · id ${editando.id}` : "Preencha os dados do veículo."}
      >
        {enums.tipo === "ok" ? (
          <VeiculoForm
            key={editando?.id ?? "novo"}
            enums={enums.enums}
            veiculo={editando}
            onCancelar={fecharForm}
            onSalvo={() => {
              fecharForm();
              router.refresh();
            }}
          />
        ) : enums.tipo === "erro" ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-6 text-center">
            <AlertTriangle className="size-6 text-danger" aria-hidden="true" />
            <p className="text-sm text-muted">{enums.mensagem}</p>
            <button
              type="button"
              onClick={() => void carregarEnums()}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-card-hover"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted" role="status">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Carregando opções…
          </div>
        )}
      </Modal>

      <ConfirmDialog
        aberto={exclusao !== null}
        titulo={qtdExclusao > 1 ? `Excluir ${qtdExclusao} veículos?` : "Excluir veículo?"}
        mensagem={
          qtdExclusao > 1
            ? "Os veículos selecionados serão removidos permanentemente. Esta ação não pode ser desfeita."
            : `"${exclusao?.veiculos[0]?.modelo ?? ""}" será removido permanentemente. Esta ação não pode ser desfeita.`
        }
        processando={excluindo}
        onConfirmar={() => void excluir()}
        onCancelar={() => setExclusao(null)}
      />
    </VeiculoActionsContext.Provider>
  );
}

export function useVeiculoActions(): VeiculoActionsApi {
  const ctx = useContext(VeiculoActionsContext);
  if (!ctx) throw new Error("useVeiculoActions deve ser usado dentro de <VeiculoActionsProvider>.");
  return ctx;
}
