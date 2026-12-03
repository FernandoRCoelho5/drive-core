// Acesso a dados da tabela usuarios, sempre via Knex (consultas parametrizadas).
const db = require('../database/db');

const TABELA = 'usuarios';

// Colunas que podem sair na resposta da API (nunca a senha).
const COLUNAS_PUBLICAS = ['id', 'nome', 'email', 'level'];

/** Busca pelo e-mail, incluindo o hash da senha (uso interno do login). */
function buscarPorEmail(email) {
  return db(TABELA).where({ email }).first();
}

/** Insere o usuário e devolve só as colunas públicas. */
async function criar(dados) {
  const [usuario] = await db(TABELA).insert(dados).returning(COLUNAS_PUBLICAS);
  return usuario;
}

module.exports = { buscarPorEmail, criar };
