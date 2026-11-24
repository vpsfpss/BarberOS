const express = require('express');
const servicoController = require('../controllers/servicoController');

const router = express.Router();

router.get('/', servicoController.listar);
router.get('/:id', servicoController.consultar);
router.post('/', servicoController.cadastrar);
router.put('/:id', servicoController.atualizar);
router.delete('/:id', servicoController.excluir);

module.exports = router;
