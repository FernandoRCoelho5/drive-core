-- Tabela de usuários da Etapa 2 (mesmo script do enunciado, com IF NOT EXISTS).
-- Alternativa ao comando "npm run db:usuarios" para rodar direto no SQL Editor do Neon.
-- A coluna senha guarda apenas o hash do bcrypt (60 caracteres), nunca a senha original.
-- level: 1 = usuário comum, 2 = administrador.
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(100) NOT NULL,
  level INT NOT NULL DEFAULT 1
);
