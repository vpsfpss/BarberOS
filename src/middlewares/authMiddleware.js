const { Usuario } = require('../models');
const versoesSessao = new Map();
let ultimaVersao = 0;

function versaoSessao(id) {
  return id === undefined ? ultimaVersao : (versoesSessao.get(id) ?? 0);
}

function invalidarSessoes(id) {
  versoesSessao.set(id, ++ultimaVersao);
}

async function obterUsuarioAutenticado(req) {
  const sessao = req.session;
  if (!Number.isInteger(sessao?.usuarioId) || !(sessao.expiraEm > Date.now())) return null;

  const usuario = await Usuario.findOne({
    attributes: ['id', 'nome', 'usuario', 'cargo', 'barbeiro_id', 'ativo'],
    where: { id: sessao.usuarioId, ativo: true },
  });
  if (usuario && sessao.versao === versaoSessao(usuario.id)) return usuario;

  await new Promise((resolve, reject) => {
    sessao.destroy(erro => erro ? reject(erro) : resolve());
  });
  return null;
}

async function exigirAuthPagina(req, res, next) {
  res.set('Cache-Control', 'no-store');
  req.usuarioAutenticado = await obterUsuarioAutenticado(req);
  if (!req.usuarioAutenticado) return res.redirect('/login');
  res.locals.perfil = req.usuarioAutenticado;
  res.locals.admin = req.usuarioAutenticado.cargo === 'admin';
  next();
}

async function exigirAuthApi(req, res, next) {
  res.set('Cache-Control', 'no-store');
  req.usuarioAutenticado = await obterUsuarioAutenticado(req);
  if (!req.usuarioAutenticado) return res.status(401).json({ erro: 'Autenticação necessária.' });
  next();
}

function protegerEscritas(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const site = req.get('Sec-Fetch-Site');
  const origem = req.get('Origin');
  const referer = req.get('Referer');
  const origemExterna = () => res.status(403).json({ erro: 'Origem da requisição não permitida.' });

  if (site === 'cross-site' || site === 'same-site') return origemExterna();
  if (origem !== undefined || referer !== undefined) {
    try {
      const destino = req.app.get('origem publica') ?? new URL(`${req.protocol}://${req.get('Host')}`).origin;
      const fonte = origem ?? new URL(referer).origin;
      if (fonte !== destino) return origemExterna();
    } catch {
      return origemExterna();
    }
  }

  next();
}

function exigirAdminPagina(req, res, next) {
  if (req.usuarioAutenticado.cargo !== 'admin') return res.redirect('/dashboard');
  next();
}

function exigirAdminApi(req, res, next) {
  if (req.usuarioAutenticado.cargo !== 'admin') {
    return res.status(403).json({ erro: 'Acesso restrito a administradores.' });
  }
  next();
}

function permitirListaOuExigirAdmin(req, res, next) {
  if (['GET', 'HEAD'].includes(req.method) && req.path === '/') return next();
  return exigirAdminApi(req, res, next);
}

module.exports = {
  obterUsuarioAutenticado, exigirAuthPagina, exigirAuthApi, protegerEscritas,
  exigirAdminPagina, exigirAdminApi, permitirListaOuExigirAdmin, versaoSessao, invalidarSessoes,
};
