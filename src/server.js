require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');
const { ConnectionError, TimeoutError } = require('sequelize');
const routes = require('./routes');
const barbeiroRoutes = require('./routes/barbeiroRoutes');
const servicoRoutes = require('./routes/servicoRoutes');
const agendamentoRoutes = require('./routes/agendamentoRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const {
  exigirAuthApi, exigirAdminApi, permitirListaOuExigirAdmin, protegerEscritas,
} = require('./middlewares/authMiddleware');
const { segredoSessao, nomeCookie, duracaoSessao, opcoesCookie } = require('./config/auth');
const database = require('./config/database');

const app = express();
const port = process.env.PORT || 3000;
const lerCorpo = [express.json(), express.urlencoded({ extended: true })];

app.use(protegerEscritas);
app.use(express.static(path.join(__dirname, '..', 'public')));

if (segredoSessao) {
  app.use(session({
    name: nomeCookie,
    secret: segredoSessao,
    saveUninitialized: false,
    resave: false,
    cookie: { ...opcoesCookie, secure: 'auto', maxAge: duracaoSessao }
  }));
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(routes);
app.use('/api/auth', lerCorpo, authRoutes);
app.use('/api/barbeiros', exigirAuthApi, permitirListaOuExigirAdmin, lerCorpo, barbeiroRoutes);
app.use('/api/servicos', exigirAuthApi, permitirListaOuExigirAdmin, lerCorpo, servicoRoutes);
app.use('/api/agendamentos', exigirAuthApi, lerCorpo, agendamentoRoutes);
app.use('/api/dashboard', exigirAuthApi, dashboardRoutes);
app.use('/api/usuarios', exigirAuthApi, exigirAdminApi, lerCorpo, usuarioRoutes);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ConnectionError || err instanceof TimeoutError) {
    return res.status(503).json({ erro: 'Banco de dados indisponível.' });
  }
  if (err.type === 'entity.too.large' || err.type === 'parameters.too.many') {
    return res.status(413).json({ erro: 'Corpo da requisição excede o limite permitido.' });
  }
  if (err.type === 'charset.unsupported' || err.type === 'encoding.unsupported') {
    return res.status(415).json({ erro: 'Codificação da requisição não suportada.' });
  }
  if (err.status === 400) {
    const mensagem = err.type === 'entity.parse.failed' && req.is('application/json')
      ? 'JSON inválido.'
      : 'Requisição inválida.';
    return res.status(400).json({ erro: mensagem });
  }
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
});

async function iniciar() {
  try {
    await database.authenticate();
    app.listen(port, () => {
      console.log(`Conexão com MySQL estabelecida. BarberOS disponível na porta ${port}.`);
    });
  } catch (erro) {
    console.error('Não foi possível conectar ao MySQL. Verifique a configuração e a disponibilidade do banco.');
    process.exitCode = 1;
  }
}

iniciar();
