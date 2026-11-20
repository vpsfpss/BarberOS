const express = require('express');
const homeController = require('../controllers/homeController');

const router = express.Router();

router.get('/', homeController.index);
router.get('/barbeiros', homeController.barbeiros);
router.get('/api/health', homeController.health);

module.exports = router;
