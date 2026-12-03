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

/** Usuário como retornado por POST /usuarios (nunca inclui a senha). */
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  level: number;
}

export interface CadastroUsuarioInput {
  nome: string;
  email: string;
  senha: string;
}

export interface LoginInput {
  email: string;
  senha: string;
}

/** Resposta de POST /login. */
export interface LoginResposta {
  token: string;
  mensagem: string;
}
