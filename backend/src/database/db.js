// Instância única do Knex, criada uma vez por processo e reutilizada
// (o cache de módulos do Node garante isso, inclusive entre invocações
// de uma mesma instância serverless na Vercel).
const knex = require('knex');
const { types } = require('pg');
const config = require('../../knexfile');

// O driver pg devolve NUMERIC/DECIMAL como string para não perder precisão.
// Os valores desta API (DECIMAL(6,2) e DECIMAL(10,2)) cabem com folga em um
// number do JavaScript, então convertemos para que o JSON tenha números.
const NUMERIC_OID = 1700;
types.setTypeParser(NUMERIC_OID, (value) => (value === null ? null : Number(value)));

if (!process.env.DATABASE_URL) {
  console.warn('[db] DATABASE_URL não definida. Configure o arquivo .env (veja .env.example).');
}

const db = knex(config);

module.exports = db;
