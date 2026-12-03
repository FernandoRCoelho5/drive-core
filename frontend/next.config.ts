import type { NextConfig } from "next";

// URL do backend Express. Variável SOMENTE de servidor (sem NEXT_PUBLIC_):
// o navegador nunca a conhece, pois sempre chama caminhos relativos /api/...
const API_URL = (process.env.API_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Proxy para a API. Usamos o prefixo /api/veiculos (e não /veiculos) porque
  // /veiculos e /veiculos/[id] são páginas deste app: um rewrite em /veiculos/*
  // faria a navegação para /veiculos/5 devolver o JSON da API em vez da página.
  async rewrites() {
    return [
      { source: "/api/health", destination: `${API_URL}/api/health` },
      { source: "/api/login", destination: `${API_URL}/login` },
      { source: "/api/usuarios", destination: `${API_URL}/usuarios` },
      { source: "/api/veiculos", destination: `${API_URL}/veiculos` },
      { source: "/api/veiculos/:path*", destination: `${API_URL}/veiculos/:path*` },
    ];
  },
};

export default nextConfig;
