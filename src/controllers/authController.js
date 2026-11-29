const bcrypt = require('bcrypt');
const { randomBytes } = require('node:crypto');
const { Barbeiro, Usuario } = require('../models');
const { camposPermitidos, gerarHash, senhaValida } = require('../models/contaBarbeiro');
const { invalidarSessoes, versaoSessao } = require('../middlewares/authMiddleware');
const { nomeCookie, duracaoSessao, opcoesCookie } = require('../config/auth');

const tentativasLogin = new Map();
const tentativasSenha = new Map();
const limite = 5;
const janela = 15 * 60 * 1000;
const hashDeComparacao = bcrypt.hashSync(randomBytes(32), 12);

setInterval(() => {
  const agora = Date.now();
  for (const tentativas of [tentativasLogin, tentativasSenha]) {
    for (const [chave, tentativa] of tentativas) {
      if (tentativa.expiraEm <= agora) tentativas.delete(chave);
    }
  }
}, janela).unref();

function registrarTentativa(tentativas, chave) {
  const agora = Date.now();
  let tentativa = tentativas.get(chave);
  if (!tentativa || tentativa.expiraEm <= agora) {
    tentativa = { total: 0, expiraEm: agora + janela };
    tentativas.set(chave, tentativa);
  }
  if (tentativa.total >= limite) return Math.ceil((tentativa.expiraEm - agora) / 1000);
  tentativa.total++;
  return 0;
}

function responderLimite(res, espera) {
  res.set('Retry-After', String(espera));
  return res.status(429).json({ erro: 'Muitas tentativas. Tente novamente mais tarde.' });
}

async function login(req, res, next) {
  if (!req.session) return res.status(503).json({ erro: 'Autenticação indisponível.' });

  const { usuario: usuarioInformado, senha } = req.body ?? {};
  const usuario = typeof usuarioInformado === 'string' ? usuarioInformado.trim() : '';
  if (!req.is('application/json') || !usuario || usuario.length > 50
    || typeof senha !== 'string' || !senha || Buffer.byteLength(senha) > 72) {
    return res.status(400).json({ erro: 'Informe usuário e senha válidos em JSON.' });
  }

  const espera = registrarTentativa(tentativasLogin, req.ip);
  if (espera) return responderLimite(res, espera);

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

function encerrarSessao(req, res, next, responder) {
  function finalizar(erro) {
    if (erro) return next(erro);
    res.clearCookie(nomeCookie, { ...opcoesCookie, secure: Boolean(req.app.get('origem publica')) || req.secure });
    responder();
  }

  if (req.session) return req.session.destroy(finalizar);
  finalizar();
}

function logout(req, res, next) {
  encerrarSessao(req, res, next, () => res.status(204).end());
}

async function me(req, res) {
  const { usuario, nome, cargo, ativo, barbeiro_id } = req.usuarioAutenticado;
  const barbeiro = cargo === 'barbeiro' && barbeiro_id
    ? await Barbeiro.findByPk(barbeiro_id, { attributes: ['id', 'nome', 'especialidade'] })
    : null;
  res.json({ usuario, nome, cargo, ativo, barbeiro });
}

async function alterarSenha(req, res, next) {
  const { senhaAtual, novaSenha } = req.body ?? {};
  if (!req.is('application/json') || !camposPermitidos(req.body, ['senhaAtual', 'novaSenha'])
    || typeof senhaAtual !== 'string' || !senhaAtual || Buffer.byteLength(senhaAtual) > 72) {
    return res.status(400).json({ erro: 'Informe somente a senha atual e a nova senha em JSON. A senha atual deve ter até 72 bytes.' });
  }
  if (!senhaValida(novaSenha)) {
    return res.status(400).json({ erro: 'A nova senha deve ter pelo menos 8 caracteres e até 72 bytes.' });
  }

  const { id } = req.usuarioAutenticado;
  const espera = registrarTentativa(tentativasSenha, id);
  if (espera) return responderLimite(res, espera);

  const conta = await Usuario.scope('paraLogin').findOne({ where: { id, ativo: true } });
  if (!conta || versaoSessao(id) !== req.session.versao) {
    return res.status(401).json({ erro: 'Autenticação necessária.' });
  }
  if (!await bcrypt.compare(senhaAtual, conta.senha_hash)) {
    return res.status(400).json({ erro: 'Senha atual incorreta.' });
  }
  if (novaSenha === senhaAtual) {
    return res.status(400).json({ erro: 'A nova senha deve ser diferente da senha atual.' });
  }

  const senha_hash = await gerarHash(novaSenha);
  const conflito = () => res.status(409).json({ erro: 'A conta foi alterada em outra operação. Entre novamente e tente de novo.' });
  if (versaoSessao(id) !== req.session.versao) return conflito();

  // Atualiza somente se o hash comparado ainda for o hash em uso.
  const [alteradas] = await Usuario.update({ senha_hash }, {
    where: { id, ativo: true, senha_hash: conta.senha_hash },
  });
  if (!alteradas) return conflito();

  invalidarSessoes(id);
  encerrarSessao(req, res, next, () => res.json({
    mensagem: 'Senha alterada com sucesso. Entre novamente com sua nova senha.',
  }));
}

module.exports = { login, logout, me, alterarSenha };
