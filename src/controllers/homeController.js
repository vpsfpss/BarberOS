const { sessaoValida } = require('../middlewares/authMiddleware');

const paginaInicial = '/barbeiros';

exports.index = (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.redirect(sessaoValida(req) ? paginaInicial : '/login');
};

exports.login = (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (sessaoValida(req)) return res.redirect(paginaInicial);
  res.render('login', { title: 'Login | BarberOS' });
};

exports.barbeiros = (req, res) => {
  res.render('index', { title: 'Barbeiros | BarberOS' });
};

exports.servicos = (req, res) => {
  res.render('servicos', { title: 'Serviços | BarberOS' });
};

exports.health = (req, res) => {
  res.json({ status: 'ok' });
};
