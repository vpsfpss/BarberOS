const express = require('express');
const barbeiroController = require('../controllers/barbeiroController');

const router = express.Router();

router.get('/', barbeiroController.listar);
router.get('/:id', barbeiroController.consultar);
router.post('/', barbeiroController.cadastrar);
router.put('/:id', barbeiroController.atualizar);
router.delete('/:id', barbeiroController.excluir);

module.exports = router;
