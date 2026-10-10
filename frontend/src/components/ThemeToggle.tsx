"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY } from "@/lib/theme";

type Tema = "dark" | "light";

// O tema vive no atributo data-theme do <html> (definido antes da pintura pelo
// script inline do layout). Este componente apenas observa e altera esse atributo.
function lerTema(): Tema {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function assinar(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const tema = useSyncExternalStore<Tema>(assinar, lerTema, () => "dark");
  const proximo: Tema = tema === "dark" ? "light" : "dark";

  function alternar() {
    document.documentElement.dataset.theme = proximo;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, proximo);
    } catch {
      // localStorage indisponível (modo privado etc.): o tema vale só para esta sessão.
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      className="inline-flex size-9 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-card hover:text-text"
      aria-label={tema === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
      title={tema === "dark" ? "Tema claro" : "Tema escuro"}
    >
      {tema === "dark" ? <Sun className="size-4.5" aria-hidden="true" /> : <Moon className="size-4.5" aria-hidden="true" />}
    </button>
  );
}
