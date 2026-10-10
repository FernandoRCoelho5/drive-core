// Controladores do recurso /veiculos: recebem a requisição, validam,
// chamam o repositório e definem o status HTTP da resposta.
// O Express 5 encaminha automaticamente as promessas rejeitadas ao
// middleware de erros, por isso não há try/catch aqui.
const repositorio = require('../repositories/veiculosRepository');
const { validarVeiculo, validarId } = require('../validators/veiculoValidator');
const HttpError = require('../utils/httpError');

function obterId(req) {
  const id = validarId(req.params.id);
  if (id === null) {
    throw new HttpError(400, 'O id deve ser um número inteiro positivo.');
  }
  return id;
}

function naoEncontrado(id) {
  return new HttpError(404, `Veículo com id ${id} não encontrado.`);
}

// GET /veiculos
async function listar(req, res) {
  const veiculos = await repositorio.listar();
  res.status(200).json(veiculos);
}

// GET /veiculos/:id
async function buscarPorId(req, res) {
  const id = obterId(req);
  const veiculo = await repositorio.buscarPorId(id);
  if (!veiculo) throw naoEncontrado(id);
  res.status(200).json(veiculo);
}

// POST /veiculos
async function criar(req, res) {
  const enums = await repositorio.listarEnums();
  const { dados, detalhes } = validarVeiculo(req.body, enums);
  if (detalhes.length > 0) {
    throw new HttpError(400, 'Dados inválidos.', detalhes);
  }
  const veiculo = await repositorio.criar(dados);
  res.status(201).json(veiculo);
}

// PUT /veiculos/:id
async function atualizar(req, res) {
  const id = obterId(req);
  const enums = await repositorio.listarEnums();
  const { dados, detalhes } = validarVeiculo(req.body, enums, { parcial: true });
  if (detalhes.length > 0) {
    throw new HttpError(400, 'Dados inválidos.', detalhes);
  }
  if (Object.keys(dados).length === 0) {
    throw new HttpError(400, 'Nenhum campo válido foi enviado para atualização.');
  }
  const veiculo = await repositorio.atualizar(id, dados);
  if (!veiculo) throw naoEncontrado(id);
  res.status(200).json(veiculo);
}

// DELETE /veiculos/:id
async function remover(req, res) {
  const id = obterId(req);
  const removido = await repositorio.remover(id);
  if (!removido) throw naoEncontrado(id);
  res.status(204).end();
}

// GET /veiculos/meta/enums
async function listarEnums(req, res) {
  const enums = await repositorio.listarEnums();
  res.status(200).json(enums);
}

module.exports = { listar, buscarPorId, criar, atualizar, remover, listarEnums };
