const { Transaction, ForeignKeyConstraintError } = require('sequelize');
const database = require('../config/database');
const { Agendamento, Barbeiro, Servico } = require('../models');

function idValido(id) {
  return /^[1-9]\d*$/.test(String(id)) && Number(id) <= 2147483647;
}

function dadosValidos(dados) {
  if (!dados || typeof dados.cliente_nome !== 'string' || !dados.cliente_nome.trim() ||
      dados.cliente_nome.trim().length > 100 || !Number.isInteger(dados.barbeiro_id) ||
      !idValido(dados.barbeiro_id) || !Number.isInteger(dados.servico_id) || !idValido(dados.servico_id) ||
      typeof dados.data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dados.data) ||
      dados.data < '1000-01-01' || dados.data > '9999-12-31' ||
      typeof dados.horario !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(dados.horario)) return false;
  const data = new Date(`${dados.data}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === dados.data;
}

function instante(data, horario) {
  return Date.parse(`${data}T${horario.length === 5 ? horario + ':00' : horario}Z`);
}

exports.listar = async (req, res) => {
  try { return res.json(await Agendamento.findAll()); }
  catch (erro) { return res.status(500).json({ erro: 'Erro interno do servidor.' }); }
};

exports.detalhados = async (req, res) => {
  try { return res.json(await Agendamento.findAll({ include: [Barbeiro, Servico] })); }
  catch (erro) { return res.status(500).json({ erro: 'Erro interno do servidor.' }); }
};

exports.consultar = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  try {
    const agendamento = await Agendamento.findByPk(req.params.id);
    if (!agendamento) return res.status(404).json({ erro: 'Agendamento não encontrado.' });
    return res.json(agendamento);
  } catch (erro) { return res.status(500).json({ erro: 'Erro interno do servidor.' }); }
};

async function salvar(req, res, atualizar) {
  if (atualizar && !idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  if (!dadosValidos(req.body)) return res.status(400).json({ erro: 'Dados do agendamento inválidos.' });
  try {
    const resultado = await database.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async (transaction) => {
      let agendamento;
      if (atualizar) {
        agendamento = await Agendamento.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
        if (!agendamento) return { status: 404, erro: 'Agendamento não encontrado.' };
      }
      const barbeiro = await Barbeiro.findByPk(req.body.barbeiro_id, { transaction, lock: transaction.LOCK.UPDATE });
      const servico = await Servico.findByPk(req.body.servico_id, { transaction, lock: transaction.LOCK.SHARE });
      if (!barbeiro || !servico) return { status: 400, erro: 'Barbeiro ou serviço não encontrado.' };
      const existentes = await Agendamento.findAll({ where: { barbeiro_id: barbeiro.id }, include: [Servico], transaction });
      const inicio = instante(req.body.data, req.body.horario);
      const fim = inicio + servico.duracao * 60000;
      const conflito = existentes.some((item) => {
        if (agendamento && item.id === agendamento.id) return false;
        const outroInicio = instante(item.data, item.horario);
        return inicio < outroInicio + item.Servico.duracao * 60000 && outroInicio < fim;
      });
      if (conflito) return { status: 409, erro: 'Barbeiro possui agendamento nesse horário.' };
      const { cliente_nome, barbeiro_id, servico_id, data, horario } = req.body;
      const dados = { cliente_nome: cliente_nome.trim(), barbeiro_id, servico_id, data, horario: horario.length === 5 ? horario + ':00' : horario };
      if (agendamento) await agendamento.update(dados, { transaction });
      else agendamento = await Agendamento.create(dados, { transaction });
      return { status: atualizar ? 200 : 201, agendamento };
    });
    return resultado.erro ? res.status(resultado.status).json({ erro: resultado.erro }) : res.status(resultado.status).json(resultado.agendamento);
  } catch (erro) {
    if (erro instanceof ForeignKeyConstraintError) return res.status(400).json({ erro: 'Barbeiro ou serviço não encontrado.' });
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
}

exports.cadastrar = (req, res) => salvar(req, res, false);
exports.atualizar = (req, res) => salvar(req, res, true);
exports.excluir = async (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido.' });
  try {
    const agendamento = await Agendamento.findByPk(req.params.id);
    if (!agendamento) return res.status(404).json({ erro: 'Agendamento não encontrado.' });
    await agendamento.destroy();
    return res.status(204).end();
  } catch (erro) { return res.status(500).json({ erro: 'Erro interno do servidor.' }); }
};
