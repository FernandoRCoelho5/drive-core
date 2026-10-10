// Middlewares de 404 e de tratamento global de erros.
// Todas as respostas de erro seguem o formato { erro, detalhes? }.
const HttpError = require('../utils/httpError');

// Códigos do PostgreSQL que indicam dado inválido enviado pelo cliente.
// https://www.postgresql.org/docs/current/errcodes-appendix.html
const ERROS_DE_DADOS_PG = new Set([
  '22P02', // invalid_text_representation (ex.: valor fora do enum)
  '22003', // numeric_value_out_of_range
  '22001', // string_data_right_truncation
  '23502', // not_null_violation
  '23514', // check_violation
]);

function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: `Rota ${req.method} ${req.path} não encontrada.` });
}

// eslint-disable-next-line no-unused-vars -- o Express identifica o handler de erro pelos 4 parâmetros
function tratarErros(err, req, res, next) {
  if (err instanceof HttpError) {
    const corpo = { erro: err.message };
    if (err.detalhes && err.detalhes.length > 0) corpo.detalhes = err.detalhes;
    return res.status(err.status).json(corpo);
  }

  // JSON malformado no corpo (lançado pelo express.json()).
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON malformado no corpo da requisição.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Corpo da requisição muito grande.' });
  }

  if (err.code && ERROS_DE_DADOS_PG.has(err.code)) {
    return res.status(400).json({ erro: 'Dados rejeitados pelo banco de dados. Verifique os valores enviados.' });
  }

  // Erro inesperado: registra no servidor (sem a URL de conexão) e não vaza detalhes ao cliente.
  console.error('[erro]', err.code || '', err.message);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { rotaNaoEncontrada, tratarErros };
