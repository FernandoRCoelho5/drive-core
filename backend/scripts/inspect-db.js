// npm run db:inspect
// Mostra os valores dos enums e as colunas da tabela veiculos (somente leitura).
const db = require('../src/database/db');
const { valoresDoEnum } = require('../src/repositories/veiculosRepository');

async function main() {
  for (const tipo of ['tipo_propulsao_enum', 'status_producao_enum']) {
    const valores = await valoresDoEnum(tipo);
    console.log(`${tipo}:`, valores.length ? valores.join(', ') : '(tipo não encontrado)');
  }

  const colunas = await db('information_schema.columns')
    .select('column_name', 'data_type', 'udt_name', 'is_nullable', 'column_default')
    .where({ table_schema: 'public', table_name: 'veiculos' })
    .orderBy('ordinal_position');

  if (colunas.length === 0) {
    console.log('\nTabela "veiculos" não encontrada.');
  } else {
    console.log('\nColunas da tabela veiculos:');
    console.table(colunas);
    const [{ total }] = await db('veiculos').count({ total: '*' });
    console.log(`Registros: ${total}`);
  }
}

main()
  .catch((err) => {
    console.error('Falha ao inspecionar o banco:', err.message);
    process.exitCode = 1;
  })
  .finally(() => db.destroy());
