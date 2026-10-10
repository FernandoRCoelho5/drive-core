"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CarFront,
  ChevronLeft,
  ChevronRight,
  Eye,
  EllipsisVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { formatarBRL, formatarEnum, formatarKm, formatarKwh } from "@/lib/format";
import { FILTROS_PADRAO, OPCOES_POR_PAGINA, filtrosParaQuery, type ColunaOrdenavel, type Filtros } from "@/lib/filtros";
import type { Enums, Veiculo } from "@/types/veiculo";
import { Badge } from "./Badge";
import { useVeiculoActions } from "./VeiculoActions";

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function comparar(a: Veiculo, b: Veiculo, coluna: ColunaOrdenavel): number {
  const va = a[coluna];
  const vb = b[coluna];
  // Valores nulos sempre ao final.
  if (va == null && vb == null) return 0;
  if (va == null) return 1;
  if (vb == null) return -1;
  if (typeof va === "number" && typeof vb === "number") return va - vb;
  return String(va).localeCompare(String(vb), "pt-BR", { sensitivity: "base" });
}

// ---------------------------------------------------------------------------
// Componente
// ---------------------------------------------------------------------------

interface VeiculosPanelProps {
  veiculos: Veiculo[];
  enums?: Enums;
  filtrosIniciais?: Filtros;
  /** "recentes": versão enxuta do Dashboard, sem barra de ferramentas e paginação. */
  variante?: "completo" | "recentes";
}

export function VeiculosPanel({
  veiculos,
  enums,
  filtrosIniciais = FILTROS_PADRAO,
  variante = "completo",
}: VeiculosPanelProps) {
  const completo = variante === "completo";
  const { abrirCadastro, abrirEdicao, confirmarExclusao } = useVeiculoActions();
  const [filtros, setFiltros] = useState<Filtros>(filtrosIniciais);
  const [selecionados, setSelecionados] = useState<Set<number>>(() => new Set());

  /** Atualiza os filtros e reflete na URL sem recarregar a página. */
  function atualizar(parcial: Partial<Filtros>, manterPagina = false) {
    const novos = { ...filtros, ...parcial, pagina: manterPagina ? (parcial.pagina ?? filtros.pagina) : 1 };
    setFiltros(novos);
    if (completo) window.history.replaceState(null, "", `${window.location.pathname}${filtrosParaQuery(novos)}`);
  }

  const filtrados = useMemo(() => {
    if (!completo) return veiculos;
    const termo = normalizar(filtros.q.trim());
    const lista = veiculos.filter(
      (v) =>
        (!termo || normalizar(v.modelo).includes(termo)) &&
        (!filtros.tipo || v.tipo_propulsao === filtros.tipo) &&
        (!filtros.status || v.status_producao === filtros.status),
    );
    const sinal = filtros.dir === "asc" ? 1 : -1;
    return lista.sort((a, b) => {
      const c = comparar(a, b, filtros.ordem);
      // nulos continuam ao final mesmo em ordem decrescente
      if (a[filtros.ordem] == null || b[filtros.ordem] == null) return c;
      return c * sinal;
    });
  }, [veiculos, filtros, completo]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / filtros.porPagina));
  const pagina = Math.min(filtros.pagina, totalPaginas);
  const visiveis = completo ? filtrados.slice((pagina - 1) * filtros.porPagina, pagina * filtros.porPagina) : filtrados;

  // Seleção (ignora ids que deixaram de existir após uma exclusão).
  const selecionadosExistentes = veiculos.filter((v) => selecionados.has(v.id));
  const todosVisiveisSelecionados = visiveis.length > 0 && visiveis.every((v) => selecionados.has(v.id));
  const algunsVisiveisSelecionados = visiveis.some((v) => selecionados.has(v.id));

  function alternarSelecao(id: number) {
    setSelecionados((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id);
      else novo.add(id);
      return novo;
    });
  }

  function alternarTodosVisiveis() {
    setSelecionados((atual) => {
      const novo = new Set(atual);
      for (const v of visiveis) {
        if (todosVisiveisSelecionados) novo.delete(v.id);
        else novo.add(v.id);
      }
      return novo;
    });
  }

  function ordenarPor(coluna: ColunaOrdenavel) {
    const dir = filtros.ordem === coluna && filtros.dir === "asc" ? "desc" : "asc";
    atualizar({ ordem: coluna, dir });
  }

  const temFiltro = Boolean(filtros.q || filtros.tipo || filtros.status);

  return (
    <div className="rounded-xl border border-border bg-card shadow-soft">
      {completo && (
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2 text-sm text-muted">
            <label htmlFor="por-pagina">Itens</label>
            <select
              id="por-pagina"
              value={filtros.porPagina}
              onChange={(e) => atualizar({ porPagina: Number(e.target.value) })}
              className={controleClasses}
            >
              {OPCOES_POR_PAGINA.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="grid flex-1 gap-3 sm:grid-cols-3 lg:ml-auto lg:max-w-3xl">
            <div className="relative">
              <label htmlFor="busca-modelo" className="sr-only">
                Buscar por modelo
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="busca-modelo"
                type="search"
                value={filtros.q}
                onChange={(e) => atualizar({ q: e.target.value })}
                placeholder="Buscar por modelo…"
                className={`${controleClasses} w-full pl-9`}
              />
            </div>
            <FiltroEnum
              id="filtro-tipo"
              rotulo="Tipo de propulsão"
              todos="Todos os tipos"
              valor={filtros.tipo}
              opcoes={enums?.tipo_propulsao ?? []}
              onChange={(tipo) => atualizar({ tipo })}
            />
            <FiltroEnum
              id="filtro-status"
              rotulo="Status de produção"
              todos="Todos os status"
              valor={filtros.status}
              opcoes={enums?.status_producao ?? []}
              onChange={(status) => atualizar({ status })}
            />
          </div>
        </div>
      )}

      {completo && selecionadosExistentes.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border bg-primary/5 px-4 py-2.5 text-sm" role="status">
          <span>
            <strong className="tabular">{selecionadosExistentes.length}</strong>{" "}
            {selecionadosExistentes.length === 1 ? "selecionado" : "selecionados"}
          </span>
          <button
            type="button"
            onClick={() =>
              confirmarExclusao(selecionadosExistentes, { aoConcluir: () => setSelecionados(new Set()) })
            }
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium text-danger hover:bg-danger/10"
          >
            <Trash2 className="size-4" aria-hidden="true" /> Excluir selecionados
          </button>
          <button
            type="button"
            onClick={() => setSelecionados(new Set())}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-muted hover:text-text"
          >
            <X className="size-4" aria-hidden="true" /> Limpar seleção
          </button>
        </div>
      )}

      {visiveis.length === 0 ? (
        <EstadoVazio
          semDados={veiculos.length === 0}
          onLimpar={temFiltro ? () => atualizar({ q: "", tipo: "", status: "" }) : undefined}
          onNovo={abrirCadastro}
        />
      ) : (
        <>
          {/* Tabela (telas médias e grandes) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Lista de veículos</caption>
              <thead className="text-xs tracking-wide text-muted uppercase">
                <tr className="border-b border-border">
                  {completo && (
                    <th scope="col" className="w-10 py-3 pl-4">
                      <Checkbox
                        checked={todosVisiveisSelecionados}
                        indeterminate={!todosVisiveisSelecionados && algunsVisiveisSelecionados}
                        onChange={alternarTodosVisiveis}
                        rotulo="Selecionar todos os veículos desta página"
                      />
                    </th>
                  )}
                  {CABECALHOS.map(({ coluna, rotulo, numerico }) => (
                    <th
                      key={coluna}
                      scope="col"
                      className={`px-3 py-3 font-medium whitespace-nowrap ${numerico ? "text-right" : ""}`}
                      aria-sort={
                        completo && filtros.ordem === coluna ? (filtros.dir === "asc" ? "ascending" : "descending") : undefined
                      }
                    >
                      {completo ? (
                        <BotaoOrdenar
                          rotulo={rotulo}
                          ativo={filtros.ordem === coluna}
                          dir={filtros.dir}
                          numerico={numerico}
                          onClick={() => ordenarPor(coluna)}
                        />
                      ) : (
                        rotulo
                      )}
                    </th>
                  ))}
                  <th scope="col" className="py-3 pr-4 text-right font-medium">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((v) => (
                  <tr
                    key={v.id}
                    className={`border-b border-border/70 transition-colors duration-150 last:border-0 hover:bg-card-hover ${
                      selecionados.has(v.id) ? "bg-primary/5" : ""
                    }`}
                  >
                    {completo && (
                      <td className="py-3 pl-4">
                        <Checkbox
                          checked={selecionados.has(v.id)}
                          onChange={() => alternarSelecao(v.id)}
                          rotulo={`Selecionar ${v.modelo}`}
                        />
                      </td>
                    )}
                    <td className="tabular px-3 py-3 text-muted">#{v.id}</td>
                    <td className="max-w-[16rem] truncate px-3 py-3 font-medium" title={v.modelo}>
                      <Link href={`/veiculos/${v.id}`} className="rounded hover:text-primary">
                        {v.modelo}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <Badge valor={v.tipo_propulsao} />
                    </td>
                    <td className="tabular px-3 py-3 text-right">{v.ano_modelo}</td>
                    <td className="tabular px-3 py-3 text-right whitespace-nowrap">{formatarKm(v.autonomia_km)}</td>
                    <td className="tabular px-3 py-3 text-right whitespace-nowrap">{formatarKwh(v.capacidade_bateria_kwh)}</td>
                    <td className="tabular px-3 py-3 text-right font-medium whitespace-nowrap">{formatarBRL(v.preco_base)}</td>
                    <td className="px-3 py-3">
                      <Badge valor={v.status_producao} />
                    </td>
                    <td className="py-3 pr-4">
                      <AcoesLinha
                        veiculo={v}
                        onEditar={() => abrirEdicao(v)}
                        onExcluir={() => confirmarExclusao([v])}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards (mobile) */}
          <ul className="divide-y divide-border md:hidden">
            {visiveis.map((v) => (
              <li key={v.id} className="flex flex-col gap-3 p-4">
                <div className="flex items-start gap-3">
                  {completo && (
                    <Checkbox
                      checked={selecionados.has(v.id)}
                      onChange={() => alternarSelecao(v.id)}
                      rotulo={`Selecionar ${v.modelo}`}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link href={`/veiculos/${v.id}`} className="block truncate font-medium hover:text-primary">
                      {v.modelo}
                    </Link>
                    <p className="tabular text-xs text-muted">
                      #{v.id} · {v.ano_modelo}
                    </p>
                  </div>
                  <AcoesLinha veiculo={v} onEditar={() => abrirEdicao(v)} onExcluir={() => confirmarExclusao([v])} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge valor={v.tipo_propulsao} />
                  <Badge valor={v.status_producao} />
                </div>
                <dl className="tabular grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-muted">Autonomia</dt>
                    <dd>{formatarKm(v.autonomia_km)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Bateria</dt>
                    <dd>{formatarKwh(v.capacidade_bateria_kwh)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Preço</dt>
                    <dd className="font-medium">{formatarBRL(v.preco_base)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}

      {completo && filtrados.length > 0 && (
        <nav
          aria-label="Paginação"
          className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted sm:flex-row"
        >
          <p className="tabular">
            Mostrando {(pagina - 1) * filtros.porPagina + 1}–{Math.min(pagina * filtros.porPagina, filtrados.length)} de{" "}
            {filtrados.length} {filtrados.length === 1 ? "veículo" : "veículos"}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => atualizar({ pagina: pagina - 1 }, true)}
              disabled={pagina <= 1}
              className={botaoPaginaClasses}
              aria-label="Página anterior"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <span className="tabular px-2" aria-current="page">
              Página {pagina} de {totalPaginas}
            </span>
            <button
              type="button"
              onClick={() => atualizar({ pagina: pagina + 1 }, true)}
              disabled={pagina >= totalPaginas}
              className={botaoPaginaClasses}
              aria-label="Próxima página"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Peças auxiliares
// ---------------------------------------------------------------------------

const CABECALHOS: Array<{ coluna: ColunaOrdenavel; rotulo: string; numerico?: boolean }> = [
  { coluna: "id", rotulo: "Id" },
  { coluna: "modelo", rotulo: "Modelo" },
  { coluna: "tipo_propulsao", rotulo: "Propulsão" },
  { coluna: "ano_modelo", rotulo: "Ano", numerico: true },
  { coluna: "autonomia_km", rotulo: "Autonomia", numerico: true },
  { coluna: "capacidade_bateria_kwh", rotulo: "Bateria", numerico: true },
  { coluna: "preco_base", rotulo: "Preço", numerico: true },
  { coluna: "status_producao", rotulo: "Status" },
];

const controleClasses =
  "rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus:outline-none focus-visible:outline-2";

const botaoPaginaClasses =
  "inline-flex size-8 items-center justify-center rounded-lg border border-border text-text transition-colors duration-150 hover:bg-card-hover disabled:pointer-events-none disabled:opacity-40";

function FiltroEnum({
  id,
  rotulo,
  todos,
  valor,
  opcoes,
  onChange,
}: {
  id: string;
  rotulo: string;
  todos: string;
  valor: string;
  opcoes: string[];
  onChange: (valor: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {rotulo}
      </label>
      <select id={id} value={valor} onChange={(e) => onChange(e.target.value)} className={`${controleClasses} w-full`}>
        <option value="">{todos}</option>
        {opcoes.map((o) => (
          <option key={o} value={o}>
            {formatarEnum(o)}
          </option>
        ))}
      </select>
    </div>
  );
}

function BotaoOrdenar({
  rotulo,
  ativo,
  dir,
  numerico,
  onClick,
}: {
  rotulo: string;
  ativo: boolean;
  dir: "asc" | "desc";
  numerico?: boolean;
  onClick: () => void;
}) {
  const Icone = !ativo ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded uppercase transition-colors duration-150 hover:text-text ${
        ativo ? "text-primary" : ""
      } ${numerico ? "flex-row-reverse" : ""}`}
    >
      {rotulo}
      <Icone className={`size-3.5 ${ativo ? "" : "opacity-50"}`} aria-hidden="true" />
      <span className="sr-only">(ordenar)</span>
    </button>
  );
}

function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  rotulo,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  rotulo: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={rotulo}
      className="size-4 cursor-pointer rounded border-border accent-[var(--primary)]"
    />
  );
}

function AcoesLinha({ veiculo, onEditar, onExcluir }: { veiculo: Veiculo; onEditar: () => void; onExcluir: () => void }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  // Fecha o menu ao clicar fora ou pressionar Esc.
  useEffect(() => {
    if (!aberto) return;
    function aoClicar(e: MouseEvent) {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    }
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAberto(false);
        botao.current?.focus();
      }
    }
    document.addEventListener("mousedown", aoClicar);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("mousedown", aoClicar);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  const menuId = `menu-acoes-${veiculo.id}`;

  return (
    <div ref={raiz} className="relative flex items-center justify-end gap-1">
      <Link
        href={`/veiculos/${veiculo.id}`}
        className="inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-card-hover hover:text-text"
        aria-label={`Ver detalhes de ${veiculo.modelo}`}
        title="Detalhes"
      >
        <Eye className="size-4" aria-hidden="true" />
      </Link>
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={aberto ? menuId : undefined}
        aria-label={`Mais ações para ${veiculo.modelo}`}
        className="inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-card-hover hover:text-text"
      >
        <EllipsisVertical className="size-4" aria-hidden="true" />
      </button>
      {aberto && (
        <div
          id={menuId}
          role="menu"
          className="absolute top-9 right-0 z-20 w-40 overflow-hidden rounded-lg border border-border bg-card py-1 shadow-soft"
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={() => {
              setAberto(false);
              onEditar();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-card-hover focus-visible:bg-card-hover"
          >
            <Pencil className="size-4 text-muted" aria-hidden="true" /> Editar
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setAberto(false);
              onExcluir();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger hover:bg-danger/10 focus-visible:bg-danger/10"
          >
            <Trash2 className="size-4" aria-hidden="true" /> Excluir
          </button>
        </div>
      )}
    </div>
  );
}

function EstadoVazio({ semDados, onLimpar, onNovo }: { semDados: boolean; onLimpar?: () => void; onNovo: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="rounded-full bg-primary/10 p-3 text-primary ring-1 ring-primary/20">
        <CarFront className="size-6" aria-hidden="true" />
      </span>
      <p className="font-medium">{semDados ? "Nenhum veículo cadastrado" : "Nenhum veículo encontrado"}</p>
      <p className="max-w-sm text-sm text-muted">
        {semDados
          ? "Cadastre o primeiro veículo da montadora para vê-lo aqui."
          : "Nenhum veículo corresponde à busca e aos filtros aplicados."}
      </p>
      {semDados ? (
        <button
          type="button"
          onClick={onNovo}
          className="mt-1 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-glow hover:opacity-90"
        >
          <Plus className="size-4" aria-hidden="true" /> Novo Veículo
        </button>
      ) : (
        onLimpar && (
          <button type="button" onClick={onLimpar} className="mt-1 text-sm font-medium text-primary hover:underline">
            Limpar filtros
          </button>
        )
      )}
    </div>
  );
}
