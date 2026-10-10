import { useId } from "react";

type LogoVariant = "icon" | "compact" | "full";

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  /** Altura do ícone em px. */
  size?: number;
}

/**
 * Ícone DriveCore: frente de um carro esportivo em traço, com uma engrenagem
 * no centro e um raio preenchido com gradiente ciano → azul-turquesa.
 */
export function LogoIcon({ size = 36, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const traco = `dc-traco-${id}`;
  const raio = `dc-raio-${id}`;

  // 8 dentes da engrenagem, centro (32, 37).
  const dentes = Array.from({ length: 8 }, (_, i) => {
    const angulo = (i * Math.PI) / 4;
    const x1 = 32 + Math.cos(angulo) * 8.2;
    const y1 = 37 + Math.sin(angulo) * 8.2;
    const x2 = 32 + Math.cos(angulo) * 10.6;
    const y2 = 37 + Math.sin(angulo) * 10.6;
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }).join("");

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={traco} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3FD6F2" />
          <stop offset="100%" stopColor="#1B8FB8" />
        </linearGradient>
        <linearGradient id={raio} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5BE3F7" />
          <stop offset="100%" stopColor="#1B8FB8" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${traco})`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {/* teto e para-brisa */}
        <path d="M15 25 L19.5 14.5 Q21 11 25 11 H39 Q43 11 44.5 14.5 L49 25" />
        <path d="M20.5 24 L23.5 16.5 Q24.3 15 26 15 H38 Q39.7 15 40.5 16.5 L43.5 24" />
        {/* retrovisores */}
        <path d="M14.5 22.5 H9.5 Q8 22.5 8 24 V25" />
        <path d="M49.5 22.5 H54.5 Q56 22.5 56 24 V25" />
        {/* carroceria */}
        <path d="M8 29 Q8 25 12 25 H52 Q56 25 56 29 V46 Q56 49 53 49 H11 Q8 49 8 46 Z" />
        {/* faróis */}
        <path d="M12 31 L20.5 33 L19.5 36.5 L12 35.5 Z" />
        <path d="M52 31 L43.5 33 L44.5 36.5 L52 35.5 Z" />
        {/* para-choque */}
        <path d="M12 43 H19" />
        <path d="M45 43 H52" />
        {/* rodas */}
        <path d="M13 49 V53.5 Q13 55 14.5 55 H19.5 Q21 55 21 53.5 V49" />
        <path d="M43 49 V53.5 Q43 55 44.5 55 H49.5 Q51 55 51 53.5 V49" />
        {/* engrenagem */}
        <circle cx="32" cy="37" r="8.2" />
        <path d={dentes} strokeWidth="3" />
      </g>
      {/* raio */}
      <path d="M33.6 30.5 L28.2 38 H31.6 L30.2 43.5 L35.8 35.8 H32.3 Z" fill={`url(#${raio})`} />
    </svg>
  );
}

/** Wordmark: "Drive" em ciano + "Core" na cor do texto (branco no escuro). */
function Wordmark({ className = "text-xl" }: { className?: string }) {
  return (
    <span className={`font-display font-bold leading-none tracking-tight ${className}`}>
      <span className="text-primary">Drive</span>
      <span className="text-text">Core</span>
    </span>
  );
}

export function Logo({ variant = "compact", className = "", size }: LogoProps) {
  if (variant === "icon") {
    return (
      <span className={className} role="img" aria-label="DriveCore">
        <LogoIcon size={size ?? 36} />
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`} role="img" aria-label="DriveCore">
        <LogoIcon size={size ?? 36} />
        <Wordmark />
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-col items-center gap-3 ${className}`} role="img" aria-label="DriveCore — Vehicle Management Software">
      <LogoIcon size={size ?? 96} />
      <span className="flex flex-col items-center gap-2">
        <Wordmark className="text-4xl" />
        <span className="font-display text-[0.65rem] font-medium uppercase tracking-[0.28em] text-primary">
          Vehicle Management Software
        </span>
      </span>
    </span>
  );
}
