// Controladores de usuários: cadastro (createUser) e autenticação (authUser).
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const repositorio = require('../repositories/usuariosRepository');
const { validarCadastro, validarLogin } = require('../validators/usuarioValidator');
const HttpError = require('../utils/httpError');

const SALT_ROUNDS = 10;
const MENSAGEM_CREDENCIAIS = 'Credenciais inválidas';

// Hash de uma senha qualquer, usado quando o e-mail não existe: assim o login
// leva o mesmo tempo nos dois casos e não revela se o e-mail está cadastrado.
const HASH_FICTICIO = bcrypt.hashSync('senha-ficticia-para-comparacao', SALT_ROUNDS);

// Código do PostgreSQL para violação de UNIQUE.
const PG_UNIQUE_VIOLATION = '23505';

function emailJaCadastrado() {
  return new HttpError(409, 'E-mail já cadastrado.');
}

// POST /usuarios
async function createUser(req, res) {
  const { dados, detalhes } = validarCadastro(req.body);
  if (detalhes.length > 0) {
    throw new HttpError(400, 'Dados inválidos.', detalhes);
  }

  const existente = await repositorio.buscarPorEmail(dados.email);
  if (existente) throw emailJaCadastrado();

  const senhaHash = await bcrypt.hash(dados.senha, SALT_ROUNDS);

  try {
    const usuario = await repositorio.criar({ ...dados, senha: senhaHash });
    // usuario contém apenas id, nome, email e level.
    res.status(201).json(usuario);
  } catch (err) {
    // Dois cadastros simultâneos com o mesmo e-mail: o UNIQUE do banco barra o segundo.
    if (err.code === PG_UNIQUE_VIOLATION) throw emailJaCadastrado();
    throw err;
  }
}

// POST /login
async function authUser(req, res) {
  const credenciais = validarLogin(req.body);
  if (!credenciais) {
    throw new HttpError(400, 'Informe email e senha.');
  }

  const usuario = await repositorio.buscarPorEmail(credenciais.email);
  const senhaConfere = await bcrypt.compare(credenciais.senha, usuario ? usuario.senha : HASH_FICTICIO);

  // E-mail inexistente e senha incorreta recebem a mesma resposta.
  if (!usuario || !senhaConfere) {
    throw new HttpError(401, MENSAGEM_CREDENCIAIS);
  }

  const payload = { id: usuario.id, nome: usuario.nome, level: usuario.level };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });

  res.status(200).json({ token, mensagem: 'Autenticação realizada com sucesso' });
}

module.exports = { createUser, authUser };
