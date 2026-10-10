// Camada de acesso a dados: todas as consultas ao banco passam por aqui,
// sempre via Knex (consultas parametrizadas, sem concatenação de valores).
const db = require('../database/db');

const TABELA = 'veiculos';

function listar() {
  return db(TABELA).select('*').orderBy('id', 'asc');
}

function buscarPorId(id) {
  return db(TABELA).where({ id }).first();
}

async function criar(dados) {
  const [veiculo] = await db(TABELA).insert(dados).returning('*');
  return veiculo;
}

/** Retorna o registro atualizado ou undefined se o id não existir. */
async function atualizar(id, dados) {
  const [veiculo] = await db(TABELA).where({ id }).update(dados).returning('*');
  return veiculo;
}

/** Retorna true se algum registro foi removido. */
async function remover(id) {
  const removidos = await db(TABELA).where({ id }).del();
  return removidos > 0;
}

// ---------------------------------------------------------------------------
// Enums do PostgreSQL
// ---------------------------------------------------------------------------
// Os valores aceitos por tipo_propulsao e status_producao são descobertos no
// catálogo do Postgres (pg_type/pg_enum), em vez de fixados no código.
// Ficam em cache por alguns minutos para não consultar o catálogo a cada POST/PUT.

const ENUM_TYPES = {
  tipo_propulsao: 'tipo_propulsao_enum',
  status_producao: 'status_producao_enum',
};
const CACHE_TTL_MS = 5 * 60 * 1000;
let enumCache = null;

async function valoresDoEnum(nomeTipo) {
  const resultado = await db.raw(
    `SELECT e.enumlabel
       FROM pg_type t
       JOIN pg_enum e ON t.oid = e.enumtypid
      WHERE t.typname = ?
      ORDER BY e.enumsortorder`,
    [nomeTipo],
  );
  return resultado.rows.map((linha) => linha.enumlabel);
}

/** @returns {Promise<{tipo_propulsao: string[], status_producao: string[]}>} */
async function listarEnums() {
  if (enumCache && Date.now() - enumCache.carregadoEm < CACHE_TTL_MS) {
    return enumCache.valores;
  }
  const [tipoPropulsao, statusProducao] = await Promise.all([
    valoresDoEnum(ENUM_TYPES.tipo_propulsao),
    valoresDoEnum(ENUM_TYPES.status_producao),
  ]);
  const valores = { tipo_propulsao: tipoPropulsao, status_producao: statusProducao };
  enumCache = { valores, carregadoEm: Date.now() };
  return valores;
}

module.exports = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  remover,
  listarEnums,
  valoresDoEnum,
};
