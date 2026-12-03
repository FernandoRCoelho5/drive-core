// Middleware de autenticação: exige um token JWT válido no cabeçalho
// "Authorization: Bearer <token>". Aplicado só nas rotas que alteram dados.
const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const cabecalho = req.headers.authorization;
  const partes = typeof cabecalho === 'string' ? cabecalho.trim().split(/\s+/) : [];

  // Sem cabeçalho ou fora do formato "Bearer <token>".
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ erro: 'Token não informado' });
  }

  try {
    // algorithms fixo: só aceita tokens assinados com HS256 (o padrão do jwt.sign).
    const decodificado = jwt.verify(partes[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.usuario = decodificado;
    return next();
  } catch {
    // Assinatura inválida, token adulterado, malformado ou expirado.
    return res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

module.exports = auth;
