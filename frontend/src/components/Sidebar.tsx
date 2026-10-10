"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Car, Factory, LayoutDashboard, PanelLeftClose, PanelLeftOpen, X, type LucideIcon } from "lucide-react";
import { Logo } from "./Logo";

interface ItemNav {
  href: string;
  rotulo: string;
  icone: LucideIcon;
  ativo: (pathname: string, status: string | null) => boolean;
}

const ITENS: ItemNav[] = [
  { href: "/", rotulo: "Dashboard", icone: LayoutDashboard, ativo: (p) => p === "/" },
  {
    href: "/veiculos",
    rotulo: "Veículos",
    icone: Car,
    ativo: (p, status) => p.startsWith("/veiculos") && status !== "em_producao",
  },
  {
    href: "/veiculos?status=em_producao",
    rotulo: "Produção",
    icone: Factory,
    ativo: (p, status) => p === "/veiculos" && status === "em_producao",
  },
];

interface SidebarProps {
  recolhida: boolean;
  abertaMobile: boolean;
  onAlternarRecolhida: () => void;
  onFecharMobile: () => void;
}

export function Sidebar({ recolhida, abertaMobile, onAlternarRecolhida, onFecharMobile }: SidebarProps) {
  return (
    <>
      {/* Fundo escurecido do drawer no mobile */}
      <div
        aria-hidden="true"
        onClick={onFecharMobile}
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 lg:hidden ${
          abertaMobile ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        id="menu-lateral"
        aria-label="Menu principal"
        onKeyDown={(e) => e.key === "Escape" && onFecharMobile()}
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-[transform,width] duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:translate-x-0 ${
          abertaMobile ? "translate-x-0" : "-translate-x-full"
        } ${recolhida ? "lg:w-[72px]" : "lg:w-64"}`}
      >
        <div className={`flex h-16 items-center border-b border-border px-4 ${recolhida ? "lg:justify-center lg:px-0" : ""}`}>
          <Link href="/" onClick={onFecharMobile} className="rounded-lg" aria-label="DriveCore — ir para o Dashboard">
            {recolhida ? (
              <>
                <Logo variant="icon" size={34} className="hidden lg:block" />
                <Logo variant="compact" size={34} className="lg:hidden" />
              </>
            ) : (
              <Logo variant="compact" size={34} />
            )}
          </Link>
          <button
            type="button"
            onClick={onFecharMobile}
            className="ml-auto rounded-lg p-1.5 text-muted hover:text-text lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4">
          <Suspense fallback={<ListaNav pathname="" status={null} recolhida={recolhida} onNavegar={onFecharMobile} />}>
            <ListaNavComRota recolhida={recolhida} onNavegar={onFecharMobile} />
          </Suspense>
        </nav>

        <div className="hidden border-t border-border p-3 lg:block">
          <button
            type="button"
            onClick={onAlternarRecolhida}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors duration-150 hover:bg-card hover:text-text ${
              recolhida ? "justify-center px-0" : ""
            }`}
            aria-label={recolhida ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!recolhida}
            aria-controls="menu-lateral"
          >
            {recolhida ? (
              <PanelLeftOpen className="size-4.5" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="size-4.5" aria-hidden="true" /> Recolher
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

// useSearchParams fica isolado sob <Suspense> para não bloquear a renderização do shell.
function ListaNavComRota(props: { recolhida: boolean; onNavegar: () => void }) {
  const pathname = usePathname();
  const status = useSearchParams().get("status");
  return <ListaNav pathname={pathname} status={status} {...props} />;
}

function ListaNav({
  pathname,
  status,
  recolhida,
  onNavegar,
}: {
  pathname: string;
  status: string | null;
  recolhida: boolean;
  onNavegar: () => void;
}) {
  return (
    <ul className="flex flex-col gap-1">
      {ITENS.map(({ href, rotulo, icone: Icone, ativo }) => {
        const estaAtivo = ativo(pathname, status);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavegar}
              aria-current={estaAtivo ? "page" : undefined}
              title={recolhida ? rotulo : undefined}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                recolhida ? "lg:justify-center lg:px-0" : ""
              } ${estaAtivo ? "bg-primary/12 text-primary" : "text-muted hover:bg-card hover:text-text"}`}
            >
              {estaAtivo && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary shadow-[0_0_10px_var(--primary)]"
                />
              )}
              <Icone className="size-4.5 shrink-0" aria-hidden="true" />
              <span className={recolhida ? "lg:sr-only" : ""}>{rotulo}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
