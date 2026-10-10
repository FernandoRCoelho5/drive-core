const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const inteiro = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const VAZIO = "—";

export function formatarBRL(valor: number | null | undefined): string {
  return valor == null ? VAZIO : brl.format(valor);
}

export function formatarKm(valor: number | null | undefined): string {
  return valor == null ? VAZIO : `${inteiro.format(valor)} km`;
}

export function formatarKwh(valor: number | null | undefined): string {
  return valor == null ? VAZIO : `${decimal.format(valor)} kWh`;
}

export function formatarInteiro(valor: number): string {
  return inteiro.format(valor);
}

// Acentuação de palavras comuns nos enums (os valores do banco não têm acento).
const ACENTOS: Record<string, string> = {
  eletrico: "elétrico",
  hibrido: "híbrido",
  combustao: "combustão",
  producao: "produção",
  plugin: "plug-in",
};

/** "em_producao" -> "Em produção"; valores desconhecidos só trocam "_" por espaço. */
export function formatarEnum(valor: string): string {
  const texto = valor
    .split("_")
    .map((parte) => ACENTOS[parte.toLowerCase()] ?? parte)
    .join(" ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
