import { formatarEnum } from "@/lib/format";

type Tom = "info" | "success" | "warning" | "danger" | "neutral";

// Associação por palavra-chave, para funcionar com quaisquer valores de enum
// que existam no banco. Valores desconhecidos recebem o tom neutro.
const PALAVRAS_CHAVE: Array<[RegExp, Tom]> = [
  [/eletric/i, "info"],
  [/hibrid/i, "success"],
  [/combust|gasol|diesel|flex/i, "neutral"],
  [/produc|ativo/i, "warning"],
  [/descontinu|cancel|inativ/i, "danger"],
  [/planej|desenvolv|prototip/i, "neutral"],
];

export function tomDoValor(valor: string): Tom {
  return PALAVRAS_CHAVE.find(([regex]) => regex.test(valor))?.[1] ?? "neutral";
}

const CLASSES: Record<Tom, string> = {
  info: "bg-info/15 text-info ring-info/30",
  success: "bg-success/15 text-success ring-success/30",
  warning: "bg-warning/15 text-warning ring-warning/30",
  danger: "bg-danger/15 text-danger ring-danger/30",
  neutral: "bg-neutral/15 text-neutral ring-neutral/30",
};

export function Badge({ valor }: { valor: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${CLASSES[tomDoValor(valor)]}`}
    >
      {formatarEnum(valor)}
    </span>
  );
}
