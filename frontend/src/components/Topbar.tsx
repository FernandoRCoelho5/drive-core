"use client";

import Form from "next/form";
import { Bell, Menu, Plus, Search, Settings } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { useVeiculoActions } from "./VeiculoActions";

export function Topbar({ onAbrirMenu }: { onAbrirMenu: () => void }) {
  const { abrirCadastro } = useVeiculoActions();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onAbrirMenu}
        className="rounded-lg p-2 text-muted hover:bg-card hover:text-text lg:hidden"
        aria-label="Abrir menu"
        aria-controls="menu-lateral"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      {/* Busca global: GET /veiculos?q=... (navegação no cliente via next/form) */}
      <Form action="/veiculos" role="search" className="relative w-full max-w-sm">
        <label htmlFor="busca-global" className="sr-only">
          Buscar veículo
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id="busca-global"
          name="q"
          type="search"
          placeholder="Buscar veículo…"
          autoComplete="off"
          className="w-full rounded-lg border border-border bg-bg py-2 pr-3 pl-9 text-sm text-text placeholder:text-muted transition-colors duration-150 hover:border-muted/60 focus:outline-none focus-visible:outline-2"
        />
      </Form>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <button
          type="button"
          disabled
          title="Em breve"
          aria-label="Configurações (em breve)"
          className="hidden size-9 items-center justify-center rounded-lg text-muted opacity-60 sm:inline-flex"
        >
          <Settings className="size-4.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled
          title="Em breve"
          aria-label="Notificações (em breve)"
          className="relative hidden size-9 items-center justify-center rounded-lg text-muted opacity-60 sm:inline-flex"
        >
          <Bell className="size-4.5" aria-hidden="true" />
          <span className="absolute top-2 right-2 size-1.5 rounded-full bg-danger" aria-hidden="true" />
        </button>
        <span
          className="hidden size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-2 font-display text-xs font-semibold text-on-primary sm:inline-flex"
          title="Usuário de demonstração"
          aria-label="Usuário: Admin DriveCore"
          role="img"
        >
          AD
        </span>
        <button
          type="button"
          onClick={abrirCadastro}
          className="ml-1 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-on-primary shadow-glow transition-opacity duration-150 hover:opacity-90 sm:px-4"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Novo Veículo</span>
          <span className="sr-only sm:hidden">Novo Veículo</span>
        </button>
      </div>
    </header>
  );
}
