// Definição das rotas da API.
const { Router } = require('express');
const controller = require('./controllers/controllerProd');

const router = Router();

// Saúde da aplicação (útil para verificar o deploy).
router.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Rota de apoio ao frontend. Declarada ANTES de /veiculos/:id.
router.get('/veiculos/meta/enums', controller.listarEnums);

router.get('/veiculos', controller.listar);
router.get('/veiculos/:id', controller.buscarPorId);
router.post('/veiculos', controller.criar);
router.put('/veiculos/:id', controller.atualizar);
router.delete('/veiculos/:id', controller.remover);

module.exports = router;
