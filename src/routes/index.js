const express = require('express');
const homeController = require('../controllers/homeController');
const { exigirAuthPagina } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', homeController.index);
router.get('/login', homeController.login);
router.get('/dashboard', exigirAuthPagina, homeController.dashboard);
router.get('/barbeiros', exigirAuthPagina, homeController.barbeiros);
router.get('/servicos', exigirAuthPagina, homeController.servicos);
router.get('/agendamentos', exigirAuthPagina, homeController.agendamentos);
router.get('/api/health', homeController.health);

module.exports = router;
