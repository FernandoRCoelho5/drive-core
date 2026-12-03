"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Loader2, Save } from "lucide-react";
import { ApiError, api, eErroDeSessao, mensagemDeErro } from "@/lib/api";
import { formatarEnum } from "@/lib/format";
import { ANO_MIN, anoMaximo, validarFormulario, type ErrosDeCampo, type VeiculoFormValues } from "@/lib/schemas";
import type { Enums, Veiculo } from "@/types/veiculo";
import { useAuth } from "./AuthProvider";
import { useToast } from "./Toaster";

const STATUS_PADRAO = "em_producao";

function valoresIniciais(enums: Enums, veiculo?: Veiculo): VeiculoFormValues {
  if (veiculo) {
    return {
      modelo: veiculo.modelo,
      tipo_propulsao: veiculo.tipo_propulsao,
      ano_modelo: String(veiculo.ano_modelo),
      autonomia_km: veiculo.autonomia_km == null ? "" : String(veiculo.autonomia_km),
      capacidade_bateria_kwh: veiculo.capacidade_bateria_kwh == null ? "" : String(veiculo.capacidade_bateria_kwh),
      preco_base: String(veiculo.preco_base),
      status_producao: veiculo.status_producao,
    };
  }
  return {
    modelo: "",
    tipo_propulsao: "",
    ano_modelo: String(new Date().getFullYear()),
    autonomia_km: "",
    capacidade_bateria_kwh: "",
    preco_base: "",
    status_producao: enums.status_producao.includes(STATUS_PADRAO) ? STATUS_PADRAO : (enums.status_producao[0] ?? ""),
  };
}

interface VeiculoFormProps {
  enums: Enums;
  /** Ausente = cadastro; presente = edição. */
  veiculo?: Veiculo;
  onSalvo: (veiculo: Veiculo) => void;
  onCancelar: () => void;
}

export function VeiculoForm({ enums, veiculo, onSalvo, onCancelar }: VeiculoFormProps) {
  const toast = useToast();
  const { exigirLogin } = useAuth();
  const [valores, setValores] = useState<VeiculoFormValues>(() => valoresIniciais(enums, veiculo));
  const [erros, setErros] = useState<ErrosDeCampo>({});
  const [enviando, setEnviando] = useState(false);

  function alterar(campo: keyof VeiculoFormValues, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = validarFormulario(valores, enums);
    if (!resultado.ok) {
      setErros(resultado.erros);
      focarPrimeiroErro(evento.currentTarget, resultado.erros);
      return;
    }

    setEnviando(true);
    try {
      const salvo = veiculo
        ? await api.atualizarVeiculo(veiculo.id, resultado.dados)
        : await api.criarVeiculo(resultado.dados);
      toast.sucesso(veiculo ? `Veículo "${salvo.modelo}" atualizado.` : `Veículo "${salvo.modelo}" cadastrado.`);
      onSalvo(salvo);
    } catch (erro) {
      // Erros de validação da API (detalhes) aparecem nos campos correspondentes.
      if (erro instanceof ApiError && erro.detalhes.length > 0) {
        const daApi: ErrosDeCampo = {};
        for (const d of erro.detalhes) {
          if (d.campo in valores) daApi[d.campo as keyof VeiculoFormValues] ??= capitalizar(d.mensagem);
        }
        setErros(daApi);
      }
      toast.erro(mensagemDeErro(erro));
      // Sessão expirada: o login abre por cima do formulário, que mantém os dados digitados.
      if (eErroDeSessao(erro)) exigirLogin();
    } finally {
      setEnviando(false);
    }
  }

  const anoMax = anoMaximo();

  return (
    <form onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
      <Campo id="modelo" rotulo="Modelo" erro={erros.modelo} className="sm:col-span-2">
        <input
          id="modelo"
          name="modelo"
          value={valores.modelo}
          onChange={(e) => alterar("modelo", e.target.value)}
          maxLength={100}
          autoComplete="off"
          placeholder="Ex.: DriveCore Volt GT"
          className={inputClasses(erros.modelo)}
          {...ariaErro("modelo", erros.modelo)}
        />
      </Campo>

      <Campo id="tipo_propulsao" rotulo="Tipo de propulsão" erro={erros.tipo_propulsao}>
        <select
          id="tipo_propulsao"
          name="tipo_propulsao"
          value={valores.tipo_propulsao}
          onChange={(e) => alterar("tipo_propulsao", e.target.value)}
          className={inputClasses(erros.tipo_propulsao)}
          {...ariaErro("tipo_propulsao", erros.tipo_propulsao)}
        >
          <option value="" disabled>
            Selecione…
          </option>
          {enums.tipo_propulsao.map((v) => (
            <option key={v} value={v}>
              {formatarEnum(v)}
            </option>
          ))}
        </select>
      </Campo>

      <Campo id="ano_modelo" rotulo="Ano do modelo" erro={erros.ano_modelo}>
        <input
          id="ano_modelo"
          name="ano_modelo"
          type="number"
          inputMode="numeric"
          min={ANO_MIN}
          max={anoMax}
          step={1}
          value={valores.ano_modelo}
          onChange={(e) => alterar("ano_modelo", e.target.value)}
          className={inputClasses(erros.ano_modelo)}
          {...ariaErro("ano_modelo", erros.ano_modelo)}
        />
      </Campo>

      <Campo id="autonomia_km" rotulo="Autonomia (km)" opcional erro={erros.autonomia_km}>
        <input
          id="autonomia_km"
          name="autonomia_km"
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={valores.autonomia_km}
          onChange={(e) => alterar("autonomia_km", e.target.value)}
          placeholder="Ex.: 450"
          className={inputClasses(erros.autonomia_km)}
          {...ariaErro("autonomia_km", erros.autonomia_km)}
        />
      </Campo>

      <Campo id="capacidade_bateria_kwh" rotulo="Capacidade da bateria (kWh)" opcional erro={erros.capacidade_bateria_kwh}>
        <input
          id="capacidade_bateria_kwh"
          name="capacidade_bateria_kwh"
          type="number"
          inputMode="decimal"
          min={0}
          max={9999.99}
          step={0.01}
          value={valores.capacidade_bateria_kwh}
          onChange={(e) => alterar("capacidade_bateria_kwh", e.target.value)}
          placeholder="Ex.: 75.50"
          className={inputClasses(erros.capacidade_bateria_kwh)}
          {...ariaErro("capacidade_bateria_kwh", erros.capacidade_bateria_kwh)}
        />
      </Campo>

      <Campo id="preco_base" rotulo="Preço base (R$)" erro={erros.preco_base}>
        <input
          id="preco_base"
          name="preco_base"
          type="number"
          inputMode="decimal"
          min={0.01}
          step={0.01}
          value={valores.preco_base}
          onChange={(e) => alterar("preco_base", e.target.value)}
          placeholder="Ex.: 189900.00"
          className={inputClasses(erros.preco_base)}
          {...ariaErro("preco_base", erros.preco_base)}
        />
      </Campo>

      <Campo id="status_producao" rotulo="Status de produção" erro={erros.status_producao}>
        <select
          id="status_producao"
          name="status_producao"
          value={valores.status_producao}
          onChange={(e) => alterar("status_producao", e.target.value)}
          className={inputClasses(erros.status_producao)}
          {...ariaErro("status_producao", erros.status_producao)}
        >
          {enums.status_producao.map((v) => (
            <option key={v} value={v}>
              {formatarEnum(v)}
            </option>
          ))}
        </select>
      </Campo>

      <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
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
          {enviando ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {veiculo ? "Salvar alterações" : "Cadastrar veículo"}
        </button>
      </div>
    </form>
  );
}

function Campo({
  id,
  rotulo,
  opcional = false,
  erro,
  className = "",
  children,
}: {
  id: string;
  rotulo: string;
  opcional?: boolean;
  erro?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium">
        {rotulo} {opcional && <span className="font-normal text-muted">(opcional)</span>}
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
  return `tabular w-full rounded-lg border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted/70 transition-colors duration-150 focus:outline-none focus-visible:outline-2 ${
    erro ? "border-danger" : "border-border hover:border-muted/60"
  }`;
}

function ariaErro(id: string, erro?: string) {
  return { "aria-invalid": erro ? true : undefined, "aria-describedby": erro ? `${id}-erro` : undefined };
}

function focarPrimeiroErro(form: HTMLFormElement, erros: ErrosDeCampo) {
  const primeiro = Object.keys(erros)[0];
  if (primeiro) form.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1) + (texto.endsWith(".") ? "" : ".");
}
