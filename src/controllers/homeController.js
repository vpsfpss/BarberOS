const { obterUsuarioAutenticado } = require('../middlewares/authMiddleware');

const paginaInicial = '/dashboard';

exports.index = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.redirect(await obterUsuarioAutenticado(req) ? paginaInicial : '/login');
};

exports.login = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (await obterUsuarioAutenticado(req)) return res.redirect(paginaInicial);
  res.render('login', { title: 'Login | BarberOS' });
};

exports.dashboard = (req, res) => {
  res.render('dashboard', { title: 'Dashboard | BarberOS' });
};

exports.admin = (req, res) => {
  res.render('admin', { title: 'Painel administrativo | BarberOS' });
};

exports.barbeiros = (req, res) => {
  res.render('index', { title: 'Barbeiros | BarberOS' });
};

exports.servicos = (req, res) => {
  res.render('servicos', { title: 'Serviços | BarberOS' });
};

exports.agendamentos = (req, res) => {
  res.render('agendamentos', { title: 'Agendamentos | BarberOS' });
};

exports.health = (req, res) => {
  res.json({ status: 'ok' });
};
