const express = require('express');
const authController = require('../controllers/authController');
const { exigirAuthApi } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', exigirAuthApi, authController.me);
router.patch('/senha', exigirAuthApi, authController.alterarSenha);

module.exports = router;
