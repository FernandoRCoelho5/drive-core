// Cria e configura o app Express, sem chamar listen().
// É usado tanto pelo server.js (execução local) quanto pela função
// serverless da Vercel (api/index.js).
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/errorHandler');

if (!process.env.JWT_SECRET) {
  console.warn('[auth] JWT_SECRET não definida. O login e as rotas protegidas não vão funcionar (veja .env.example).');
}

const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json());

// Página inicial com um resumo das rotas disponíveis.
app.get('/', (req, res) => {
  res.json({
    nome: 'DriveCore API',
    descricao: 'API REST de gerenciamento de veículos',
    rotas: {
      publicas: [
        'POST /usuarios',
        'POST /login',
        'GET /veiculos',
        'GET /veiculos/:id',
        'GET /veiculos/meta/enums',
        'GET /api/health',
      ],
      protegidas: ['POST /veiculos', 'PUT /veiculos/:id', 'DELETE /veiculos/:id'],
    },
    autenticacao: 'Envie o cabeçalho "Authorization: Bearer <token>" obtido em POST /login.',
  });
});

app.use(routes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;
