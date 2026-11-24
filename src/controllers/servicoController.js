const { ForeignKeyConstraintError, Transaction } = require('sequelize');
const database = require('../config/database');
const { Servico, Agendamento } = require('../models');

function idValido(id) {
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) <= 2147483647;
}

function dadosValidos(dados) {
  return dados && typeof dados.nome === 'string' && dados.nome.trim().length > 0 &&
    dados.nome.trim().length <= 100 && typeof dados.preco === 'number' &&
    Number.isFinite(dados.preco) && dados.preco > 0 && dados.preco <= 999999.99 &&
    /^\d+(\.\d{1,2})?$/.test(String(dados.preco)) &&
    Number.isInteger(dados.duracao) && dados.duracao > 0 && dados.duracao <= 2147483647;
}

exports.listar = async (req, res) => {
  try {
    return res.json(await Servico.findAll());
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.consultar = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  try {
    const servico = await Servico.findByPk(req.params.id);
    if (!servico) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    return res.json(servico);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.cadastrar = async (req, res) => {
  if (!dadosValidos(req.body)) return res.status(400).json({ erro: 'Nome, preço e duração são obrigatórios e devem ser válidos.' });
  try {
    const { nome, preco, duracao } = req.body;
    const servico = await Servico.create({ nome: nome.trim(), preco, duracao });
    return res.status(201).json(servico);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.atualizar = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ erro: 'Nome, preço e duração são obrigatórios e devem ser válidos.' });
  try {
    const resultado = await database.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (transaction) => {
      const servico = await Servico.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!servico) return { status: 404, erro: 'Serviço não encontrado.' };
      const { nome, preco, duracao } = req.body;
      if (servico.duracao !== duracao && await Agendamento.count({ where: { servico_id: servico.id }, transaction })) {
        return { status: 409, erro: 'Não é possível alterar a duração de um serviço com agendamentos vinculados.' };
      }
      await servico.update({ nome: nome.trim(), preco, duracao }, { transaction });
      return { servico };
    });
    if (resultado.erro) return res.status(resultado.status).json({ erro: resultado.erro });
    return res.json(resultado.servico);
  } catch (erro) {
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};

exports.excluir = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  try {
    const servico = await Servico.findByPk(req.params.id);
    if (!servico) return res.status(404).json({ erro: 'Serviço não encontrado.' });
    if (await Agendamento.count({ where: { servico_id: servico.id } })) {
      return res.status(409).json({ erro: 'Serviço possui agendamentos vinculados.' });
    }
    await servico.destroy();
    return res.status(204).end();
  } catch (erro) {
    if (erro instanceof ForeignKeyConstraintError) {
      return res.status(409).json({ erro: 'Serviço possui agendamentos vinculados.' });
    }
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
};
