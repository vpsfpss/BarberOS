const express = require('express');
const controller = require('../controllers/agendamentoController');
const router = express.Router();

router.get('/', controller.listar);
router.get('/detalhados', controller.detalhados);
router.get('/:id', controller.consultar);
router.post('/', controller.cadastrar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);

module.exports = router;
