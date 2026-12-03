// Validação do corpo das rotas de usuário (cadastro e login).

const NOME_MAX = 100;
const EMAIL_MAX = 150;
const SENHA_MIN = 6;
// O bcrypt considera apenas os primeiros 72 bytes da senha; acima disso
// o restante seria ignorado sem aviso, então recusamos.
const SENHA_MAX_BYTES = 72;
const LEVELS = [1, 2]; // 1 = usuário comum, 2 = administrador

// Formato simples de e-mail: algo@algo.algo, sem espaços.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function corpoValido(corpo) {
  return corpo !== null && typeof corpo === 'object' && !Array.isArray(corpo);
}

function textoPreenchido(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

/** E-mail sem espaços nas pontas e em minúsculas (evita duplicados por maiúsculas). */
function normalizarEmail(email) {
  return email.trim().toLowerCase();
}

/**
 * Valida o cadastro (POST /usuarios).
 * @returns {{ dados: {nome, email, senha, level}, detalhes: Array<{campo, mensagem}> }}
 */
function validarCadastro(corpo) {
  const detalhes = [];
  const dados = {};

  if (!corpoValido(corpo)) {
    detalhes.push({ campo: 'corpo', mensagem: 'o corpo da requisição deve ser um objeto JSON' });
    return { dados, detalhes };
  }

  const { nome, email, senha, level } = corpo;

  if (!textoPreenchido(nome)) {
    detalhes.push({ campo: 'nome', mensagem: 'campo obrigatório' });
  } else if (nome.trim().length > NOME_MAX) {
    detalhes.push({ campo: 'nome', mensagem: `deve ter no máximo ${NOME_MAX} caracteres` });
  } else {
    dados.nome = nome.trim();
  }

  if (!textoPreenchido(email)) {
    detalhes.push({ campo: 'email', mensagem: 'campo obrigatório' });
  } else {
    const normalizado = normalizarEmail(email);
    if (normalizado.length > EMAIL_MAX) {
      detalhes.push({ campo: 'email', mensagem: `deve ter no máximo ${EMAIL_MAX} caracteres` });
    } else if (!EMAIL_REGEX.test(normalizado)) {
      detalhes.push({ campo: 'email', mensagem: 'formato de e-mail inválido' });
    } else {
      dados.email = normalizado;
    }
  }

  // A senha não é alterada (sem trim): espaços fazem parte dela.
  if (typeof senha !== 'string' || senha === '') {
    detalhes.push({ campo: 'senha', mensagem: 'campo obrigatório' });
  } else if (senha.length < SENHA_MIN) {
    detalhes.push({ campo: 'senha', mensagem: `deve ter ao menos ${SENHA_MIN} caracteres` });
  } else if (Buffer.byteLength(senha, 'utf8') > SENHA_MAX_BYTES) {
    detalhes.push({ campo: 'senha', mensagem: `deve ter no máximo ${SENHA_MAX_BYTES} bytes` });
  } else {
    dados.senha = senha;
  }

  // level é opcional: ausente ou null usa o padrão do banco (1).
  if (level !== undefined && level !== null) {
    if (!LEVELS.includes(level)) {
      detalhes.push({ campo: 'level', mensagem: `valor inválido. Valores aceitos: ${LEVELS.join(', ')}` });
    } else {
      dados.level = level;
    }
  }

  return { dados, detalhes };
}

/**
 * Valida o login (POST /login): só confere se e-mail e senha foram enviados.
 * @returns {{ email: string, senha: string } | null} null se faltar algum campo
 */
function validarLogin(corpo) {
  if (!corpoValido(corpo)) return null;
  const { email, senha } = corpo;
  if (!textoPreenchido(email) || typeof senha !== 'string' || senha === '') return null;
  return { email: normalizarEmail(email), senha };
}

module.exports = { validarCadastro, validarLogin };
