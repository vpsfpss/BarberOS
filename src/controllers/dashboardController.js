const { Op } = require('sequelize');
const { Agendamento, Barbeiro, Servico } = require('../models');

const relogioBarbearia = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

exports.consultar = async (req, res) => {
  const partes = relogioBarbearia.formatToParts(new Date());
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    partes.map(({ type, value }) => [type, value]),
  );
  const hoje = `${year}-${month}-${day}`;
  const agora = `${hour}:${minute}:${second}`;

  try {
    const [agendamentos_hoje, total_barbeiros, total_servicos, proximos] = await Promise.all([
      Agendamento.count({ where: { data: hoje } }),
      Barbeiro.count(),
      Servico.count(),
      Agendamento.findAll({
        attributes: ['id', 'cliente_nome', 'data', 'horario'],
        where: {
          [Op.or]: [
            { data: { [Op.gt]: hoje } },
            { data: hoje, horario: { [Op.gte]: agora } },
          ],
        },
        include: [
          { model: Barbeiro, attributes: ['nome'] },
          { model: Servico, attributes: ['nome'] },
        ],
        order: [['data', 'ASC'], ['horario', 'ASC'], ['id', 'ASC']],
        limit: 5,
      }),
    ]);

    return res.json({
      agendamentos_hoje,
      total_barbeiros,
      total_servicos,
      proximos_agendamentos: proximos.map(agendamento => ({
        id: agendamento.id,
        cliente_nome: agendamento.cliente_nome,
        barbeiro_nome: agendamento.Barbeiro.nome,
        servico_nome: agendamento.Servico.nome,
        data: agendamento.data,
        horario: agendamento.horario,
      })),
    });
  } catch {
    return res.status(500).json({ erro: 'Não foi possível carregar os dados do dashboard.' });
  }
};
