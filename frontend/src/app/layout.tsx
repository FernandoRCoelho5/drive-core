import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "DriveCore — Vehicle Management Software",
    template: "%s · DriveCore",
  },
  description: "Painel de gerenciamento de veículos da montadora: cadastro, consulta, edição e exclusão.",
  applicationName: "DriveCore",
};

export const viewport: Viewport = {
  themeColor: "#101A2C",
  colorScheme: "dark light",
};

// Aplica o tema salvo antes da primeira pintura (evita "flash" de tema errado).
// Na primeira visita o tema é escuro, independentemente de prefers-color-scheme.
const scriptTema = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${poppins.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="min-h-dvh bg-bg text-text">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
