// Validação do corpo das requisições de veículos.
// Os valores aceitos para os enums são recebidos por parâmetro (vindos do banco).

const CAMPOS = [
  'modelo',
  'tipo_propulsao',
  'ano_modelo',
  'autonomia_km',
  'capacidade_bateria_kwh',
  'preco_base',
  'status_producao',
];
const OBRIGATORIOS = ['modelo', 'tipo_propulsao', 'ano_modelo', 'preco_base'];

const MODELO_MAX = 100;
const ANO_MIN = 1900;
const INT_MAX = 2147483647;
const BATERIA_MAX = 9999.99; // DECIMAL(6,2)
const PRECO_MAX = 99999999.99; // DECIMAL(10,2)

/** Aceita number ou string numérica; devolve number ou NaN. */
function paraNumero(valor) {
  if (typeof valor === 'number') return valor;
  if (typeof valor === 'string' && valor.trim() !== '' && /^-?\d+(\.\d+)?$/.test(valor.trim())) {
    return Number(valor.trim());
  }
  return NaN;
}

function temAteDuasCasas(n) {
  return Math.abs(n * 100 - Math.round(n * 100)) < 1e-6;
}

function vazio(valor) {
  return valor === undefined || valor === null;
}

// Cada regra devolve { valor } quando válido ou { erro } com a mensagem.
const regras = {
  modelo(valor) {
    if (typeof valor !== 'string' || valor.trim() === '') {
      return { erro: 'deve ser um texto não vazio' };
    }
    if (valor.trim().length > MODELO_MAX) {
      return { erro: `deve ter no máximo ${MODELO_MAX} caracteres` };
    }
    return { valor: valor.trim() };
  },

  ano_modelo(valor) {
    const anoMax = new Date().getFullYear() + 2;
    const n = paraNumero(valor);
    if (!Number.isInteger(n) || n < ANO_MIN || n > anoMax) {
      return { erro: `deve ser um ano inteiro entre ${ANO_MIN} e ${anoMax}` };
    }
    return { valor: n };
  },

  autonomia_km(valor) {
    if (vazio(valor)) return { valor: null };
    const n = paraNumero(valor);
    if (!Number.isInteger(n) || n < 0 || n > INT_MAX) {
      return { erro: 'deve ser um número inteiro maior ou igual a 0 (ou null)' };
    }
    return { valor: n };
  },

  capacidade_bateria_kwh(valor) {
    if (vazio(valor)) return { valor: null };
    const n = paraNumero(valor);
    if (!Number.isFinite(n) || n < 0 || n > BATERIA_MAX || !temAteDuasCasas(n)) {
      return { erro: `deve ser um número entre 0 e ${BATERIA_MAX}, com até 2 casas decimais (ou null)` };
    }
    return { valor: n };
  },

  preco_base(valor) {
    const n = paraNumero(valor);
    if (!Number.isFinite(n) || n <= 0 || n > PRECO_MAX || !temAteDuasCasas(n)) {
      return { erro: `deve ser um número maior que 0 e até ${PRECO_MAX}, com até 2 casas decimais` };
    }
    return { valor: n };
  },
};

function regraEnum(aceitos) {
  return (valor) => {
    if (typeof valor !== 'string' || !aceitos.includes(valor)) {
      return { erro: `valor inválido. Valores aceitos: ${aceitos.join(', ')}` };
    }
    return { valor };
  };
}

/**
 * Valida o corpo de um veículo.
 * @param {unknown} corpo  req.body
 * @param {{tipo_propulsao: string[], status_producao: string[]}} enums valores aceitos
 * @param {{ parcial?: boolean }} [opcoes] parcial=true no PUT (só valida os campos enviados)
 * @returns {{ dados: object, detalhes: Array<{campo: string, mensagem: string}> }}
 */
function validarVeiculo(corpo, enums, { parcial = false } = {}) {
  const detalhes = [];
  const dados = {};

  if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
    detalhes.push({ campo: 'corpo', mensagem: 'o corpo da requisição deve ser um objeto JSON' });
    return { dados, detalhes };
  }

  const validadores = {
    ...regras,
    tipo_propulsao: regraEnum(enums.tipo_propulsao),
    status_producao: regraEnum(enums.status_producao),
  };

  // Campos desconhecidos (inclusive "id") são simplesmente ignorados.
  for (const campo of CAMPOS) {
    const presente = Object.prototype.hasOwnProperty.call(corpo, campo);
    const valor = corpo[campo];

    if (!presente || valor === undefined) {
      if (!parcial && OBRIGATORIOS.includes(campo)) {
        detalhes.push({ campo, mensagem: 'campo obrigatório' });
      }
      // status_producao ausente no POST: não enviamos a chave e o banco aplica o DEFAULT.
      continue;
    }

    if (valor === null && (OBRIGATORIOS.includes(campo) || campo === 'status_producao')) {
      detalhes.push({ campo, mensagem: 'não pode ser nulo' });
      continue;
    }

    const resultado = validadores[campo](valor);
    if (resultado.erro) {
      detalhes.push({ campo, mensagem: resultado.erro });
    } else {
      dados[campo] = resultado.valor;
    }
  }

  return { dados, detalhes };
}

/** Converte o parâmetro :id em inteiro positivo, ou null se inválido. */
function validarId(param) {
  if (typeof param !== 'string' || !/^\d+$/.test(param)) return null;
  const id = Number(param);
  return id > 0 && id <= INT_MAX ? id : null;
}

module.exports = { validarVeiculo, validarId, CAMPOS };
