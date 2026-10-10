// Ponto de entrada para execução local: importa o app e sobe o servidor HTTP.
require('dotenv').config({ quiet: true });
const app = require('./src/app');

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`DriveCore API rodando em http://localhost:${PORT}`);
});
