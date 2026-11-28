const bcrypt = require('bcrypt');
const { ForeignKeyConstraintError, UniqueConstraintError } = require('sequelize');
const database = require('../config/database');
const { Barbeiro, Usuario } = require('../models');
const { invalidarSessoes } = require('../middlewares/authMiddleware');

const incluirBarbeiro = { model: Barbeiro, attributes: ['id', 'nome'] };

function idValido(id) {
  return (typeof id === 'number' || typeof id === 'string')
    && /^[1-9]\d*$/.test(id) && Number(id) <= 2147483647;
}

function camposPermitidos(body, campos) {
  return body && Object.keys(body).length === campos.length
    && campos.every(campo => Object.hasOwn(body, campo));
}

function nomeUsuario(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function senhaValida(senha) {
  return typeof senha === 'string' && [...senha].length >= 8 && Buffer.byteLength(senha) <= 72;
}

function responderConflito(erro, res, next) {
  if (erro instanceof UniqueConstraintError) {
    return res.status(409).json({ erro: 'Já existe uma conta com esse nome de usuário ou barbeiro vinculado.' });
  }
  if (erro instanceof ForeignKeyConstraintError) {
    return res.status(404).json({ erro: 'Barbeiro não encontrado.' });
  }
  return next(erro);
}

async function buscarConta(req, res, next) {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  req.conta = await Usuario.findByPk(req.params.id, { include: incluirBarbeiro });
  if (!req.conta) return res.status(404).json({ erro: 'Conta não encontrada.' });
  next();
}

function exigirContaBarbeiro(req, res, next) {
  if (req.conta.cargo !== 'barbeiro') {
    return res.status(403).json({ erro: 'Esta operação é permitida somente para contas de barbeiros.' });
  }
  next();
}

async function listar(req, res) {
  res.json(await Usuario.findAll({ include: incluirBarbeiro, order: [['id', 'ASC']] }));
}

function consultar(req, res) {
  res.json(req.conta);
}

async function cadastrar(req, res, next) {
  const { barbeiro_id, senha } = req.body ?? {};
  const usuario = nomeUsuario(req.body?.usuario);
  if (!camposPermitidos(req.body, ['barbeiro_id', 'usuario', 'senha'])
    || !idValido(barbeiro_id) || !usuario || usuario.length > 50 || !senhaValida(senha)) {
    return res.status(400).json({
      erro: 'Informe o ID do barbeiro, usuário de até 50 caracteres e senha de no mínimo 8 caracteres e até 72 bytes.',
    });
  }

  try {
    const senha_hash = await bcrypt.hash(senha, 12);
    const conta = await database.transaction(async transaction => {
      const barbeiro = await Barbeiro.findByPk(barbeiro_id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!barbeiro) return null;
      const criada = await Usuario.create({
        nome: barbeiro.nome, usuario, senha_hash, cargo: 'barbeiro', barbeiro_id: barbeiro.id, ativo: true,
      }, { transaction });
      return Usuario.findByPk(criada.id, { include: incluirBarbeiro, transaction });
    });
    if (!conta) return res.status(404).json({ erro: 'Barbeiro não encontrado.' });
    return res.status(201).json(conta);
  } catch (erro) {
    return responderConflito(erro, res, next);
  }
}

async function atualizar(req, res, next) {
  const usuario = nomeUsuario(req.body?.usuario);
  if (!camposPermitidos(req.body, ['usuario']) || !usuario || usuario.length > 50) {
    return res.status(400).json({ erro: 'Informe somente o nome de usuário, com até 50 caracteres.' });
  }
  try {
    await Usuario.update({ usuario }, { where: { id: req.conta.id } });
    return res.json(await Usuario.findByPk(req.conta.id, { include: incluirBarbeiro }));
  } catch (erro) {
    return responderConflito(erro, res, next);
  }
}

async function atualizarStatus(req, res) {
  const ativo = req.body?.ativo;
  if (!camposPermitidos(req.body, ['ativo']) || typeof ativo !== 'boolean') {
    return res.status(400).json({ erro: 'Informe somente o campo ativo, com valor true ou false.' });
  }
  await Usuario.update({ ativo }, { where: { id: req.conta.id } });
  if (!ativo) invalidarSessoes(req.conta.id);
  res.json(await Usuario.findByPk(req.conta.id, { include: incluirBarbeiro }));
}

async function redefinirSenha(req, res) {
  const senha = req.body?.senha;
  if (!camposPermitidos(req.body, ['senha']) || !senhaValida(senha)) {
    return res.status(400).json({ erro: 'Informe somente a senha, com no mínimo 8 caracteres e até 72 bytes.' });
  }
  const senha_hash = await bcrypt.hash(senha, 12);
  await Usuario.update({ senha_hash }, { where: { id: req.conta.id } });
  invalidarSessoes(req.conta.id);
  res.json({ mensagem: 'Senha redefinida com sucesso.' });
}

module.exports = { listar, consultar, cadastrar, atualizar, atualizarStatus, redefinirSenha, buscarConta, exigirContaBarbeiro };
