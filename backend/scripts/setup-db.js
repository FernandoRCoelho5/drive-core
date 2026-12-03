// npm run db:setup
// OPCIONAL e idempotente: cria os tipos enum e as tabelas veiculos e usuarios APENAS se
// ainda não existirem. Use somente em um banco novo (ex.: seu próprio projeto
// no Neon). NÃO execute no banco fornecido pelo professor, que já existe.
const db = require('../src/database/db');

const SQL_ENUMS = `
DO $$
BEGIN
  CREATE TYPE tipo_propulsao_enum AS ENUM ('combustao', 'hibrido', 'eletrico');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

DO $$
BEGIN
  CREATE TYPE status_producao_enum AS ENUM ('em_producao', 'descontinuado', 'planejado');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;
`;

const SQL_TABELA = `
CREATE TABLE IF NOT EXISTS veiculos (
  id SERIAL PRIMARY KEY,
  modelo VARCHAR(100) NOT NULL,
  tipo_propulsao tipo_propulsao_enum NOT NULL,
  ano_modelo SMALLINT NOT NULL,
  autonomia_km INT,
  capacidade_bateria_kwh DECIMAL(6,2),
  preco_base DECIMAL(10,2) NOT NULL,
  status_producao status_producao_enum NOT NULL DEFAULT 'em_producao'
);
`;

const SQL_USUARIOS = `
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(100) NOT NULL,
  level INT NOT NULL DEFAULT 1
);
`;

async function main() {
  // SQL estático (DDL), sem nenhum valor vindo do usuário.
  await db.raw(SQL_ENUMS);
  await db.raw(SQL_TABELA);
  await db.raw(SQL_USUARIOS);
  console.log('Estrutura verificada: tipos enum e tabelas "veiculos" e "usuarios" prontos.');
}

main()
  .catch((err) => {
    console.error('Falha ao preparar o banco:', err.message);
    process.exitCode = 1;
  })
  .finally(() => db.destroy());
