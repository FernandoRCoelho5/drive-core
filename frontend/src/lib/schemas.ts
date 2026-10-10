// Schemas zod que espelham as validações do backend.
// Os enums são recebidos por parâmetro porque vêm do banco.
import { z } from "zod";
import type { Enums, VeiculoInput } from "@/types/veiculo";

export const ANO_MIN = 1900;
export const anoMaximo = () => new Date().getFullYear() + 2;

/** Valores do formulário: os inputs sempre trabalham com string. */
export interface VeiculoFormValues {
  modelo: string;
  tipo_propulsao: string;
  ano_modelo: string;
  autonomia_km: string;
  capacidade_bateria_kwh: string;
  preco_base: string;
  status_producao: string;
}

export type ErrosDeCampo = Partial<Record<keyof VeiculoFormValues, string>>;

const duasCasas = (n: number) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;

/** Converte "1.234,56" ou "1234.56" em número; "" vira undefined. */
function paraNumero(valor: unknown): unknown {
  if (typeof valor !== "string") return valor;
  const texto = valor.trim();
  if (texto === "") return undefined;
  const normalizado = texto.includes(",") ? texto.replace(/\./g, "").replace(",", ".") : texto;
  return Number(normalizado);
}

const numero = (mensagem: string) =>
  z.number({ error: mensagem }).refine((n) => Number.isFinite(n), { message: mensagem });

export function criarVeiculoSchema(enums: Enums) {
  const enumObrigatorio = (valores: string[], rotulo: string) =>
    z.string().refine((v) => valores.includes(v), { message: `Selecione ${rotulo} válido.` });

  return z.object({
    modelo: z
      .string()
      .trim()
      .min(1, "Informe o modelo.")
      .max(100, "O modelo deve ter no máximo 100 caracteres."),
    tipo_propulsao: enumObrigatorio(enums.tipo_propulsao, "um tipo de propulsão"),
    ano_modelo: z.preprocess(
      paraNumero,
      numero("Informe o ano do modelo.")
        .int("O ano deve ser um número inteiro.")
        .min(ANO_MIN, `O ano deve ser no mínimo ${ANO_MIN}.`)
        .max(anoMaximo(), `O ano deve ser no máximo ${anoMaximo()}.`),
    ),
    autonomia_km: z.preprocess(
      paraNumero,
      numero("A autonomia deve ser um número.")
        .int("A autonomia deve ser um número inteiro.")
        .min(0, "A autonomia não pode ser negativa.")
        .max(2147483647, "Autonomia muito alta.")
        .optional(),
    ),
    capacidade_bateria_kwh: z.preprocess(
      paraNumero,
      numero("A capacidade deve ser um número.")
        .min(0, "A capacidade não pode ser negativa.")
        .max(9999.99, "A capacidade deve ser no máximo 9.999,99 kWh.")
        .refine(duasCasas, "Use no máximo 2 casas decimais.")
        .optional(),
    ),
    preco_base: z.preprocess(
      paraNumero,
      numero("Informe o preço base.")
        .gt(0, "O preço deve ser maior que zero.")
        .max(99999999.99, "O preço deve ser no máximo R$ 99.999.999,99.")
        .refine(duasCasas, "Use no máximo 2 casas decimais."),
    ),
    status_producao: enumObrigatorio(enums.status_producao, "um status"),
  });
}

/**
 * Valida os valores do formulário. Em caso de sucesso devolve o corpo pronto
 * para a API (campos opcionais vazios viram null).
 */
export function validarFormulario(
  valores: VeiculoFormValues,
  enums: Enums,
): { ok: true; dados: VeiculoInput } | { ok: false; erros: ErrosDeCampo } {
  const resultado = criarVeiculoSchema(enums).safeParse(valores);
  if (!resultado.success) {
    const erros: ErrosDeCampo = {};
    for (const issue of resultado.error.issues) {
      const campo = issue.path[0] as keyof VeiculoFormValues;
      erros[campo] ??= issue.message;
    }
    return { ok: false, erros };
  }
  const d = resultado.data;
  return {
    ok: true,
    dados: {
      ...d,
      autonomia_km: d.autonomia_km ?? null,
      capacidade_bateria_kwh: d.capacidade_bateria_kwh ?? null,
    },
  };
}
