// npm run db:usuarios
// Cria a tabela usuarios (Etapa 2) se ela ainda não existir. É idempotente:
// pode ser executado mais de uma vez e não altera uma tabela já existente.
// Seguro para o banco do professor, pois só cria o que falta.
const db = require('../src/database/db');

// Mesmo script SQL do enunciado, com IF NOT EXISTS.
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
  const existia = await db.schema.hasTable('usuarios');
  // SQL estático (DDL), sem nenhum valor vindo do usuário.
  await db.raw(SQL_USUARIOS);
  console.log(existia ? 'Tabela "usuarios" já existia; nada foi alterado.' : 'Tabela "usuarios" criada.');
}

main()
  .catch((err) => {
    console.error('Falha ao criar a tabela usuarios:', err.message);
    process.exitCode = 1;
  })
  .finally(() => db.destroy());
