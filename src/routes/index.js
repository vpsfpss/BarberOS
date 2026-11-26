const express = require('express');
const homeController = require('../controllers/homeController');

const router = express.Router();

router.get('/', homeController.index);
router.get('/login', homeController.login);
router.get('/barbeiros', homeController.barbeiros);
router.get('/servicos', homeController.servicos);
router.get('/api/health', homeController.health);

module.exports = router;
