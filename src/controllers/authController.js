const bcrypt = require('bcrypt');
const { randomBytes } = require('node:crypto');
const { Usuario } = require('../models');
const { versaoSessao } = require('../middlewares/authMiddleware');
const { nomeCookie, duracaoSessao, opcoesCookie } = require('../config/auth');

const tentativas = new Map();
const limite = 5;
const janela = 15 * 60 * 1000;
const hashDeComparacao = bcrypt.hashSync(randomBytes(32), 12);

setInterval(() => {
  const agora = Date.now();
  for (const [ip, tentativa] of tentativas) {
    if (tentativa.expiraEm <= agora) tentativas.delete(ip);
  }
}, janela).unref();

async function login(req, res, next) {
  if (!req.session) return res.status(503).json({ erro: 'Autenticação indisponível.' });

  const { usuario: usuarioInformado, senha } = req.body ?? {};
  const usuario = typeof usuarioInformado === 'string' ? usuarioInformado.trim() : '';
  if (!req.is('application/json') || !usuario || usuario.length > 50
    || typeof senha !== 'string' || !senha || Buffer.byteLength(senha) > 72) {
    return res.status(400).json({ erro: 'Informe usuário e senha válidos em JSON.' });
  }

  const agora = Date.now();
  let tentativa = tentativas.get(req.ip);
  if (!tentativa || tentativa.expiraEm <= agora) {
    tentativa = { total: 0, expiraEm: agora + janela };
    tentativas.set(req.ip, tentativa);
  }
  if (tentativa.total >= limite) {
    res.set('Retry-After', String(Math.ceil((tentativa.expiraEm - agora) / 1000)));
    return res.status(429).json({ erro: 'Muitas tentativas. Tente novamente mais tarde.' });
  }
  tentativa.total++;

  const versaoAntesDaConsulta = versaoSessao();
  let conta;
  try {
    conta = await Usuario.scope('paraLogin').findOne({ where: { usuario, ativo: true } });
  } catch {
    return res.status(503).json({ erro: 'Autenticação indisponível.' });
  }

  const senhaValida = await bcrypt.compare(senha, conta?.senha_hash ?? hashDeComparacao);
  const versao = conta && versaoSessao(conta.id);
  if (!conta || !senhaValida || versao > versaoAntesDaConsulta) {
    return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
  }

  req.session.regenerate(erro => {
    if (erro) return next(erro);
    req.session.usuarioId = conta.id;
    req.session.versao = versao;
    req.session.expiraEm = Date.now() + duracaoSessao;
    req.session.save(erro => {
      if (erro) return next(erro);
      res.status(200).json({ usuario: conta.usuario });
    });
  });
}

function logout(req, res, next) {
  function finalizar(erro) {
    if (erro) return next(erro);
    res.clearCookie(nomeCookie, { ...opcoesCookie, secure: req.secure });
    res.status(204).end();
  }

  if (req.session) return req.session.destroy(finalizar);
  finalizar();
}

function me(req, res) {
  res.json({ usuario: req.usuarioAutenticado.usuario });
}

module.exports = { login, logout, me };
