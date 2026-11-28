const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const tabela = document.querySelector('#tabela');
const contador = document.querySelector('#contador');
const tentarContainer = document.querySelector('#tentar-container');
const colunas = tabela.querySelectorAll('th');
const adicionar = document.querySelector('#adicionar');
const modal = document.querySelector('#modal');
const formulario = document.querySelector('#formulario');
const campos = document.querySelector('#campos');
const cliente = document.querySelector('#cliente-nome');
const barbeiro = document.querySelector('#barbeiro');
const servico = document.querySelector('#servico');
const estadoFormulario = document.querySelector('#estado-formulario');
const erroFormulario = document.querySelector('#erro-formulario');
const cancelar = document.querySelector('#cancelar');
const salvar = document.querySelector('#salvar');
const aviso = document.querySelector('#aviso');
let consultaOpcoes;
let consultaLista;
let enviando = false;

function criarLinha(agendamento) {
  const linha = document.createElement('tr');
  linha.setAttribute('role', 'row');
  const valores = [
    agendamento.cliente_nome,
    agendamento.Barbeiro?.nome,
    agendamento.Servico?.nome,
    agendamento.data.split('-').reverse().join('/'),
    agendamento.horario.slice(0, 5),
  ];

  for (const [indice, valor] of valores.entries()) {
    const celula = document.createElement('td');
    celula.className = 'data-cell';
    celula.setAttribute('role', 'cell');
    const rotulo = document.createElement('span');
    rotulo.className = 'appointment-cell-label';
    rotulo.setAttribute('aria-hidden', 'true');
    rotulo.textContent = colunas[indice].textContent;
    celula.append(rotulo, valor ?? '—');
    linha.append(celula);
  }

  return linha;
}

async function carregar() {
  consultaLista?.abort();
  consultaLista = new AbortController();
  const cancelamento = consultaLista.signal;
  const signal = AbortSignal.any([cancelamento, AbortSignal.timeout(12000)]);
  delete estado.dataset.tipo;
  estado.hidden = false;
  estado.textContent = 'Carregando agendamentos…';
  tentarContainer.hidden = true;
  tabela.hidden = true;
  contador.textContent = '';

  try {
    const resposta = await fetchInterno('/api/agendamentos/detalhados', { signal });
    if (!resposta.ok) throw new Error('Falha ao consultar agendamentos.');
    const agendamentos = await resposta.json();
    if (cancelamento.aborted) return;
    if (!Array.isArray(agendamentos)) throw new Error('Resposta inválida.');

    if (agendamentos.length === 0) {
      estado.textContent = 'Nenhum agendamento encontrado.';
      return;
    }

    const linhas = document.createDocumentFragment();
    for (const agendamento of agendamentos) linhas.append(criarLinha(agendamento));
    lista.replaceChildren(linhas);
    contador.textContent = agendamentos.length === 1 ? '1 resultado' : `${agendamentos.length} resultados`;
    estado.hidden = true;
    tabela.hidden = false;
  } catch {
    if (cancelamento.aborted) return;
    estado.dataset.tipo = 'erro';
    estado.textContent = 'Não foi possível carregar os agendamentos. Tente novamente.';
    tentarContainer.hidden = false;
  }
}

function mostrarErroFormulario(mensagem) {
  erroFormulario.hidden = false;
  erroFormulario.textContent = mensagem;
}

async function consultarOpcoes(url, sinal) {
  const resposta = await fetchInterno(url, { signal: sinal });
  if (!resposta.ok) throw new Error('Falha ao consultar opções.');
  const opcoes = await resposta.json();
  if (!Array.isArray(opcoes)) throw new Error('Resposta inválida.');
  return opcoes;
}

function preencherSelecao(campo, opcoes) {
  for (const { id, nome } of opcoes) campo.add(new Option(nome, id));
  campo.disabled = opcoes.length === 0;
}

async function abrirFormulario() {
  consultaOpcoes?.abort();
  consultaOpcoes = new AbortController();
  const cancelamento = consultaOpcoes.signal;
  const sinal = AbortSignal.any([cancelamento, AbortSignal.timeout(12000)]);
  formulario.reset();
  cliente.setCustomValidity('');
  for (const campo of [barbeiro, servico]) {
    campo.replaceChildren(campo.options[0]);
    campo.disabled = true;
  }
  salvar.disabled = true;
  erroFormulario.hidden = true;
  estadoFormulario.hidden = false;
  estadoFormulario.textContent = 'Carregando barbeiros e serviços…';
  modal.showModal();

  try {
    const [barbeiros, servicos] = await Promise.all([
      consultarOpcoes('/api/barbeiros', sinal),
      consultarOpcoes('/api/servicos', sinal),
    ]);
    if (cancelamento.aborted || !modal.open) return;
    preencherSelecao(barbeiro, barbeiros);
    preencherSelecao(servico, servicos);
    salvar.disabled = barbeiro.disabled || servico.disabled;
    if (barbeiro.disabled && servico.disabled) mostrarErroFormulario('Cadastre um barbeiro e um serviço antes de agendar.');
    else if (barbeiro.disabled) mostrarErroFormulario('Cadastre um barbeiro antes de agendar.');
    else if (servico.disabled) mostrarErroFormulario('Cadastre um serviço antes de agendar.');
  } catch {
    if (!cancelamento.aborted && modal.open) {
      mostrarErroFormulario('Não foi possível carregar barbeiros e serviços. Reabra o formulário para tentar novamente.');
    }
  } finally {
    if (!cancelamento.aborted && modal.open) estadoFormulario.hidden = true;
  }
}

formulario.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (enviando || salvar.disabled) return;
  const nome = cliente.value.trim();
  cliente.setCustomValidity(nome ? '' : 'Informe o nome do cliente.');
  if (!formulario.reportValidity()) return;

  const dados = {
    cliente_nome: nome,
    barbeiro_id: Number(barbeiro.value),
    servico_id: Number(servico.value),
    data: formulario.elements.data.value,
    horario: formulario.elements.horario.value,
  };
  enviando = true;
  campos.disabled = salvar.disabled = cancelar.disabled = true;
  erroFormulario.hidden = true;
  estadoFormulario.hidden = false;
  estadoFormulario.textContent = 'Salvando agendamento…';

  try {
    const resposta = await fetchInterno('/api/agendamentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
      signal: AbortSignal.timeout(12000),
    });
    if (!resposta.ok) {
      const erro = await resposta.json().catch(() => null);
      mostrarErroFormulario(erro?.erro || 'Não foi possível salvar o agendamento. Tente novamente.');
      return;
    }
    modal.close();
    formulario.reset();
    aviso.hidden = false;
    aviso.textContent = 'Agendamento realizado com sucesso.';
    carregar();
  } catch (erro) {
    if (erro instanceof TypeError || erro.name === 'TimeoutError') {
      mostrarErroFormulario('Falha de comunicação. Confira a listagem antes de tentar novamente.');
      carregar();
    } else {
      mostrarErroFormulario(erro.message);
    }
  } finally {
    enviando = false;
    campos.disabled = salvar.disabled = cancelar.disabled = false;
    estadoFormulario.hidden = true;
  }
});

cliente.addEventListener('input', () => cliente.setCustomValidity(''));
modal.addEventListener('cancel', evento => { if (enviando) evento.preventDefault(); });
modal.addEventListener('close', () => { if (!modal.open) consultaOpcoes?.abort(); });
cancelar.addEventListener('click', () => modal.close());
adicionar.addEventListener('click', abrirFormulario);
adicionar.hidden = false;
document.querySelector('#tentar').addEventListener('click', carregar);
carregar();
