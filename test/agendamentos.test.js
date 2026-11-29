const test = require('node:test');
const assert = require('node:assert/strict');
const database = require('../src/config/database');
const { Agendamento, Barbeiro, Servico } = require('../src/models');
const { cadastrar } = require('../src/controllers/agendamentoController');

const dados = {
  cliente_nome: 'Ana Silva',
  barbeiro_id: 1,
  servico_id: 2,
  data: '2026-11-30',
  horario: '09:00',
};

async function cadastrarAgendamento(body) {
  const resposta = {
    status(codigo) {
      this.codigo = codigo;
      return this;
    },
    json(conteudo) {
      this.conteudo = conteudo;
    },
  };
  await cadastrar({ body }, resposta);
  return resposta;
}

function simularBanco(mock) {
  const transaction = { LOCK: { UPDATE: 'UPDATE', SHARE: 'SHARE' } };
  mock.method(database, 'transaction', async (_opcoes, executar) => executar(transaction));
  mock.method(Barbeiro, 'findByPk', async () => ({ id: 1 }));
  mock.method(Servico, 'findByPk', async () => ({ duracao: 30 }));
  mock.method(Agendamento, 'findAll', async () => [
    { id: 10, data: '2026-11-30', horario: '09:00:00', Servico: { duracao: 45 } },
  ]);
  return mock.method(Agendamento, 'create', async (agendamento) => ({ id: 11, ...agendamento }));
}

test('rejeita dados inválidos sem abrir uma transação', async ({ mock }) => {
  const transacao = mock.method(database, 'transaction', async () => {});
  for (const campoInvalido of [
    { cliente_nome: '   ' },
    { barbeiro_id: '1' },
    { data: '2026-02-30' },
    { horario: '24:00' },
  ]) {
    const resposta = await cadastrarAgendamento({ ...dados, ...campoInvalido });
    assert.equal(resposta.codigo, 400);
    assert.deepEqual(resposta.conteudo, { erro: 'Dados do agendamento inválidos.' });
  }
  assert.equal(transacao.mock.callCount(), 0);
});

test('rejeita um horário sobreposto para o mesmo barbeiro', async ({ mock }) => {
  const criar = simularBanco(mock);
  const resposta = await cadastrarAgendamento({ ...dados, horario: '09:30' });
  assert.equal(resposta.codigo, 409);
  assert.deepEqual(resposta.conteudo, { erro: 'Barbeiro possui agendamento nesse horário.' });
  assert.equal(criar.mock.callCount(), 0);
});

test('aceita um agendamento que começa quando o anterior termina', async ({ mock }) => {
  const criar = simularBanco(mock);
  const resposta = await cadastrarAgendamento({ ...dados, horario: '09:45' });
  assert.equal(resposta.codigo, 201);
  assert.equal(resposta.conteudo.horario, '09:45:00');
  assert.equal(criar.mock.callCount(), 1);
});
