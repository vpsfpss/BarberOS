const express = require('express');
const homeController = require('../controllers/homeController');
const { exigirAuthPagina, exigirAdminPagina } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', homeController.index);
router.get('/login', homeController.login);
router.get('/dashboard', exigirAuthPagina, homeController.dashboard);
router.get('/barbeiros', exigirAuthPagina, exigirAdminPagina, homeController.barbeiros);
router.get('/servicos', exigirAuthPagina, exigirAdminPagina, homeController.servicos);
router.get('/agendamentos', exigirAuthPagina, homeController.agendamentos);
router.get('/admin', exigirAuthPagina, exigirAdminPagina, homeController.admin);
router.get('/api/health', homeController.health);

module.exports = router;
