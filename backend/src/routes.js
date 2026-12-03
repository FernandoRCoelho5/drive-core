// Definição das rotas da API.
const { Router } = require('express');
const controllerVeiculos = require('./controllers/controllerVeiculos');
const controllerUsuarios = require('./controllers/controllerUsuarios');
const auth = require('./middlewares/auth');

const router = Router();

// Saúde da aplicação (útil para verificar o deploy).
router.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Usuários (públicas)
router.post('/usuarios', controllerUsuarios.createUser);
router.post('/login', controllerUsuarios.authUser);

// Rota de apoio ao frontend. Declarada ANTES de /veiculos/:id.
router.get('/veiculos/meta/enums', controllerVeiculos.listarEnums);

// Veículos: consultas públicas
router.get('/veiculos', controllerVeiculos.listar);
router.get('/veiculos/:id', controllerVeiculos.buscarPorId);

// Veículos: alterações exigem token (middleware auth como segundo argumento)
router.post('/veiculos', auth, controllerVeiculos.criar);
router.put('/veiculos/:id', auth, controllerVeiculos.atualizar);
router.delete('/veiculos/:id', auth, controllerVeiculos.remover);

module.exports = router;
