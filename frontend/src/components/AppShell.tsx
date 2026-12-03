"use client";

import { useState, type ReactNode } from "react";
import { AuthProvider } from "./AuthProvider";
import { Sidebar } from "./Sidebar";
import { ToastProvider } from "./Toaster";
import { Topbar } from "./Topbar";
import { VeiculoActionsProvider } from "./VeiculoActions";

/** Estrutura da aplicação: sidebar + topbar + conteúdo, com os providers de UI e de autenticação. */
export function AppShell({ children }: { children: ReactNode }) {
  const [recolhida, setRecolhida] = useState(false);
  const [abertaMobile, setAbertaMobile] = useState(false);

  return (
    <ToastProvider>
      <AuthProvider>
        <VeiculoActionsProvider>
          <a
            href="#conteudo"
            className="sr-only z-70 rounded-lg bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Pular para o conteúdo
          </a>
          <div className="flex min-h-dvh">
            <Sidebar
              recolhida={recolhida}
              abertaMobile={abertaMobile}
              onAlternarRecolhida={() => setRecolhida((r) => !r)}
              onFecharMobile={() => setAbertaMobile(false)}
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar onAbrirMenu={() => setAbertaMobile(true)} />
              <main id="conteudo" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
                {children}
              </main>
            </div>
          </div>
        </VeiculoActionsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
