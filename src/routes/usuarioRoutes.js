const express = require('express');
const controller = require('../controllers/usuarioController');
const router = express.Router();
const alterarConta = [controller.buscarConta, controller.exigirContaBarbeiro];

router.get('/', controller.listar);
router.get('/:id', controller.buscarConta, controller.consultar);
router.post('/', controller.cadastrar);
router.put('/:id', alterarConta, controller.atualizar);
router.patch('/:id/status', alterarConta, controller.atualizarStatus);
router.patch('/:id/senha', alterarConta, controller.redefinirSenha);

module.exports = router;
