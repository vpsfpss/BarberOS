const { ForeignKeyConstraintError } = require('sequelize');
const { Barbeiro, Agendamento, Usuario } = require('../models');
const database = require('../config/database');

function idValido(id) {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) <= 2147483647;
}

function dadosValidos(dados) {
  return dados && ['nome', 'especialidade'].every((campo) =>
    typeof dados[campo] === 'string' && dados[campo].trim().length > 0 && dados[campo].length <= 100
  );
}

exports.listar = async (req, res) => {
  try {
    return res.json(await Barbeiro.findAll());
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.consultar = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  try {
    const barbeiro = await Barbeiro.findByPk(req.params.id);
    if (!barbeiro) return res.status(404).json({ erro: 'Barbeiro não encontrado.' });
    return res.json(barbeiro);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.cadastrar = async (req, res) => {
  if (!dadosValidos(req.body)) return res.status(400).json({ erro: 'Nome e especialidade são obrigatórios e devem ter até 100 caracteres.' });
  try {
    const { nome, especialidade } = req.body;
    const barbeiro = await Barbeiro.create({ nome: nome.trim(), especialidade: especialidade.trim() });
    return res.status(201).json(barbeiro);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.atualizar = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ erro: 'Nome e especialidade são obrigatórios e devem ter até 100 caracteres.' });
  try {
    const { nome, especialidade } = req.body;
    const barbeiro = await database.transaction(async transaction => {
      const registro = await Barbeiro.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!registro) return null;
      await registro.update({ nome: nome.trim(), especialidade: especialidade.trim() }, { transaction });
      await Usuario.update({ nome: registro.nome }, { where: { barbeiro_id: registro.id }, transaction });
      return registro;
    });
    if (!barbeiro) return res.status(404).json({ erro: 'Barbeiro não encontrado.' });
    return res.json(barbeiro);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.excluir = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  try {
    const barbeiro = await Barbeiro.findByPk(req.params.id);
    if (!barbeiro) return res.status(404).json({ erro: 'Barbeiro não encontrado.' });
    if (await Agendamento.count({ where: { barbeiro_id: barbeiro.id } })) {
      return res.status(409).json({ erro: 'Barbeiro possui agendamentos vinculados.' });
    }
    await barbeiro.destroy();
    return res.status(204).end();
  } catch (erro) {
    if (erro instanceof ForeignKeyConstraintError) {
      if (erro.index === 'fk_usuarios_barbeiro') {
        return res.status(409).json({ erro: 'Barbeiro possui uma conta de acesso vinculada.' });
      }
      return res.status(409).json({ erro: 'Barbeiro possui agendamentos vinculados.' });
    }
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};
