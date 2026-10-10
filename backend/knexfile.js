// Configuração do Knex.
// Lê a DATABASE_URL do arquivo .env (localmente) ou das variáveis de ambiente
// do provedor (Vercel). O dotenv não falha se o arquivo .env não existir.
require('dotenv').config({ quiet: true });

// O driver pg já trata sslmode=require como verify-full (verifica o certificado)
// e emite um aviso a cada conexão. Explicitamos verify-full para manter esse
// comportamento sem o aviso.
function normalizarUrl(url) {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    if (parsed.searchParams.get('sslmode') === 'require') {
      parsed.searchParams.set('sslmode', 'verify-full');
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

module.exports = {
  client: 'pg',
  connection: {
    connectionString: normalizarUrl(process.env.DATABASE_URL),
    // SSL obrigatório no Neon (além do sslmode=require presente na URL).
    // O certificado do Neon é válido, então mantemos a verificação ligada.
    ssl: { rejectUnauthorized: true },
  },
  // Pool pequeno: em ambiente serverless cada instância da função mantém
  // poucas conexões, e o pooler do Neon (PgBouncer) faz o restante.
  pool: { min: 0, max: 2 },
  acquireConnectionTimeout: 10000,
};
