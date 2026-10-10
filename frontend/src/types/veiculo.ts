/** Veículo como retornado pela API (DECIMAL já convertido para number). */
export interface Veiculo {
  id: number;
  modelo: string;
  tipo_propulsao: string;
  ano_modelo: number;
  autonomia_km: number | null;
  capacidade_bateria_kwh: number | null;
  preco_base: number;
  status_producao: string;
}

/** Corpo enviado em POST/PUT. */
export type VeiculoInput = Omit<Veiculo, "id">;

/** Valores aceitos pelos enums do banco (GET /veiculos/meta/enums). */
export interface Enums {
  tipo_propulsao: string[];
  status_producao: string[];
}

export interface ErroDetalhe {
  campo: string;
  mensagem: string;
}

/** Formato padronizado das respostas de erro da API. */
export interface ErroApi {
  erro: string;
  detalhes?: ErroDetalhe[];
}
