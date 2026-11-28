const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const tabela = document.querySelector('#tabela');
const contador = document.querySelector('#contador');
const tentarContainer = document.querySelector('#tentar-container');
const colunas = tabela.querySelectorAll('th');
const filtros = document.querySelector('#filtros');
const buscaCliente = document.querySelector('#buscar-cliente');
const filtroData = document.querySelector('#filtro-data');
const filtroBarbeiro = document.querySelector('#filtro-barbeiro');
const filtroServico = document.querySelector('#filtro-servico');
const erroFiltros = document.querySelector('#erro-filtros');
const tentarFiltros = document.querySelector('#tentar-filtros');
const adicionar = document.querySelector('#adicionar');
const modal = document.querySelector('#modal');
const tituloModal = document.querySelector('#titulo-modal');
const formulario = document.querySelector('#formulario');
const campos = document.querySelector('#campos');
const cliente = document.querySelector('#cliente-nome');
const barbeiro = document.querySelector('#barbeiro');
const servico = document.querySelector('#servico');
const data = document.querySelector('#data');
const horario = document.querySelector('#horario');
const estadoFormulario = document.querySelector('#estado-formulario');
const erroFormulario = document.querySelector('#erro-formulario');
const cancelar = document.querySelector('#cancelar');
const salvar = document.querySelector('#salvar');
const aviso = document.querySelector('#aviso');
const acoesAgendamento = document.querySelector('#acoes-agendamento');
const modalExcluir = document.querySelector('#modal-excluir');
const nomeExcluir = document.querySelector('#nome-excluir');
const erroExcluir = document.querySelector('#erro-excluir');
const cancelarExclusao = document.querySelector('#cancelar-exclusao');
const confirmarExclusao = document.querySelector('#confirmar-exclusao');
const textoConfirmarExclusao = confirmarExclusao.textContent;
nomeExcluir.classList.add('wrap-anywhere');
let consultaOpcoes;
let consultaCatalogo;
let consultaLista;
let agendamentos = null;
let idEdicao = null;
let idExclusao = null;
let acionadorFormulario;
let acionadorExclusao;
let enviando = false;

function mostrarAviso(mensagem) {
  aviso.textContent = mensagem;
  aviso.hidden = false;
}

async function requisitarAlteracao(caminho, opcoes, mensagemPadrao) {
  const resposta = await fetchInterno(`/api/agendamentos${caminho}`, {
    ...opcoes,
    signal: AbortSignal.timeout(12000),
  });
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => null);
    const erro = new Error(dados?.erro || mensagemPadrao);
    erro.status = resposta.status;
    throw erro;
  }
}

function mostrarErroAlteracao(campo, erro) {
  const falhaComunicacao = erro instanceof TypeError || erro.name === 'TimeoutError';
  campo.textContent = falhaComunicacao
    ? 'Falha de comunicação. Confira a listagem antes de tentar novamente.'
    : erro.message;
  campo.hidden = false;
  if (falhaComunicacao || erro.status === 404) carregar();
}

function devolverFoco(acionador) {
  // A linha pode ter saído da listagem enquanto o modal estava aberto.
  if (acionador?.getClientRects().length) acionador.focus();
  else buscaCliente.focus();
}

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

  const acoes = document.createElement('td');
  acoes.className = 'data-cell';
  acoes.setAttribute('role', 'cell');
  acoes.append(acoesAgendamento.content.cloneNode(true));
  const [editar, excluir] = acoes.querySelectorAll('button');
  const identificacao = `${valores[0]} em ${valores[3]} às ${valores[4]}`;
  editar.setAttribute('aria-label', `Editar agendamento de ${identificacao}`);
  excluir.setAttribute('aria-label', `Excluir agendamento de ${identificacao}`);
  editar.addEventListener('click', () => abrirFormulario(agendamento, editar));
  excluir.addEventListener('click', () => {
    idExclusao = agendamento.id;
    acionadorExclusao = excluir;
    nomeExcluir.textContent = `o agendamento de ${identificacao}`;
    erroExcluir.hidden = true;
    modalExcluir.showModal();
    cancelarExclusao.focus();
  });
  linha.append(acoes);

  return linha;
}

function normalizarNome(nome) {
  return nome.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

function aplicarFiltros() {
  if (!agendamentos) return;
  const busca = normalizarNome(buscaCliente.value);
  const dataSelecionada = filtroData.value;
  const barbeiroSelecionado = filtroBarbeiro.value;
  const servicoSelecionado = filtroServico.value;
  const resultados = agendamentos.filter(agendamento =>
    (!busca || normalizarNome(agendamento.cliente_nome).includes(busca)) &&
    (!dataSelecionada || agendamento.data === dataSelecionada) &&
    (!barbeiroSelecionado || String(agendamento.barbeiro_id) === barbeiroSelecionado) &&
    (!servicoSelecionado || String(agendamento.servico_id) === servicoSelecionado)
  );

  const linhas = document.createDocumentFragment();
  for (const agendamento of resultados) linhas.append(criarLinha(agendamento));
  lista.replaceChildren(linhas);
  contador.textContent = resultados.length === 1 ? '1 resultado' : `${resultados.length} resultados`;
  estado.textContent = agendamentos.length ? 'Nenhum agendamento encontrado.' : 'Nenhum agendamento cadastrado.';
  estado.hidden = resultados.length > 0;
  tabela.hidden = resultados.length === 0;
}

async function carregar() {
  consultaLista?.abort();
  consultaLista = new AbortController();
  const cancelamento = consultaLista.signal;
  const signal = AbortSignal.any([cancelamento, AbortSignal.timeout(12000)]);
  agendamentos = null;
  delete estado.dataset.tipo;
  estado.hidden = false;
  estado.textContent = 'Carregando agendamentos…';
  tentarContainer.hidden = true;
  tabela.hidden = true;
  contador.textContent = '';

  try {
    const resposta = await fetchInterno('/api/agendamentos/detalhados', { signal });
    if (!resposta.ok) throw new Error('Falha ao consultar agendamentos.');
    const dados = await resposta.json();
    if (cancelamento.aborted) return;
    if (!Array.isArray(dados)) throw new Error('Resposta inválida.');
    agendamentos = dados;
    aplicarFiltros();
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

function atualizarFiltro(campo, opcoes) {
  const anterior = campo.selectedOptions[0];
  campo.replaceChildren(campo.options[0]);
  preencherSelecao(campo, opcoes);
  if (anterior.value && !opcoes.some(opcao => String(opcao.id) === anterior.value)) campo.add(anterior);
  campo.value = anterior.value;
  campo.disabled = false;
}

function carregarCatalogo() {
  if (!consultaCatalogo) {
    const sinal = AbortSignal.timeout(12000);
    consultaCatalogo = Promise.all([
      consultarOpcoes('/api/barbeiros', sinal),
      consultarOpcoes('/api/servicos', sinal),
    ]).then(([barbeiros, servicos]) => {
      atualizarFiltro(filtroBarbeiro, barbeiros);
      atualizarFiltro(filtroServico, servicos);
      if (document.activeElement === tentarFiltros) filtroBarbeiro.focus();
      erroFiltros.hidden = true;
      return [barbeiros, servicos];
    }).finally(() => { consultaCatalogo = null; });
  }
  return consultaCatalogo;
}

async function carregarOpcoesFiltros() {
  if (tentarFiltros.getAttribute('aria-disabled') === 'true') return;
  tentarFiltros.setAttribute('aria-disabled', 'true');
  try {
    await carregarCatalogo();
  } catch {
    erroFiltros.hidden = false;
  } finally {
    tentarFiltros.removeAttribute('aria-disabled');
  }
}

function restaurarFormulario() {
  idEdicao = null;
  tituloModal.textContent = 'Novo agendamento';
  salvar.textContent = 'Salvar agendamento';
  formulario.reset();
  cliente.setCustomValidity('');
  horario.removeAttribute('step');
  for (const campo of [barbeiro, servico]) {
    campo.replaceChildren(campo.options[0]);
    campo.disabled = true;
  }
  salvar.disabled = true;
  erroFormulario.hidden = true;
  estadoFormulario.hidden = true;
}

async function abrirFormulario(agendamento = null, acionador = adicionar) {
  consultaOpcoes?.abort();
  consultaOpcoes = new AbortController();
  const cancelamento = consultaOpcoes.signal;
  restaurarFormulario();
  acionadorFormulario = acionador;
  if (agendamento) {
    idEdicao = agendamento.id;
    tituloModal.textContent = 'Editar agendamento';
    salvar.textContent = 'Salvar alterações';
    cliente.value = agendamento.cliente_nome;
    data.value = agendamento.data;
    // A API também aceita horários com segundos.
    if (agendamento.horario.length > 5 && !agendamento.horario.endsWith(':00')) horario.step = '1';
    horario.value = agendamento.horario;
  }
  estadoFormulario.hidden = false;
  estadoFormulario.textContent = 'Carregando barbeiros e serviços…';
  modal.showModal();

  try {
    const [barbeiros, servicos] = await carregarCatalogo();
    if (cancelamento.aborted || !modal.open) return;
    preencherSelecao(barbeiro, barbeiros);
    preencherSelecao(servico, servicos);
    if (agendamento) {
      barbeiro.value = agendamento.barbeiro_id;
      servico.value = agendamento.servico_id;
    }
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
    data: data.value,
    horario: horario.value,
  };
  const editando = idEdicao !== null;
  enviando = true;
  campos.disabled = salvar.disabled = cancelar.disabled = true;
  erroFormulario.hidden = true;
  aviso.hidden = true;
  estadoFormulario.hidden = false;
  estadoFormulario.textContent = 'Salvando agendamento…';

  try {
    await requisitarAlteracao(editando ? `/${idEdicao}` : '', {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    }, 'Não foi possível salvar o agendamento. Tente novamente.');
    acionadorFormulario = adicionar;
    modal.close();
    mostrarAviso(editando ? 'Agendamento atualizado com sucesso.' : 'Agendamento realizado com sucesso.');
    carregar();
  } catch (erro) {
    mostrarErroAlteracao(erroFormulario, erro);
  } finally {
    enviando = false;
    campos.disabled = salvar.disabled = cancelar.disabled = false;
    estadoFormulario.hidden = true;
  }
});

confirmarExclusao.addEventListener('click', async () => {
  if (!modalExcluir.open || confirmarExclusao.disabled) return;
  confirmarExclusao.disabled = cancelarExclusao.disabled = true;
  confirmarExclusao.textContent = 'Excluindo…';
  erroExcluir.hidden = true;
  aviso.hidden = true;

  try {
    await requisitarAlteracao(`/${idExclusao}`, { method: 'DELETE' },
      'Não foi possível excluir o agendamento. Tente novamente.');
    acionadorExclusao = adicionar;
    modalExcluir.close();
    mostrarAviso('Agendamento excluído com sucesso.');
    carregar();
  } catch (erro) {
    mostrarErroAlteracao(erroExcluir, erro);
  } finally {
    confirmarExclusao.disabled = cancelarExclusao.disabled = false;
    confirmarExclusao.textContent = textoConfirmarExclusao;
    if (modalExcluir.open) confirmarExclusao.focus();
  }
});

cliente.addEventListener('input', () => cliente.setCustomValidity(''));
modal.addEventListener('cancel', evento => { if (enviando) evento.preventDefault(); });
modal.addEventListener('close', () => {
  if (modal.open) return;
  consultaOpcoes?.abort();
  restaurarFormulario();
  devolverFoco(acionadorFormulario);
});
cancelar.addEventListener('click', () => modal.close());
modalExcluir.addEventListener('cancel', evento => { if (confirmarExclusao.disabled) evento.preventDefault(); });
modalExcluir.addEventListener('close', () => {
  if (!modalExcluir.open) devolverFoco(acionadorExclusao);
});
cancelarExclusao.addEventListener('click', () => modalExcluir.close());
adicionar.addEventListener('click', () => abrirFormulario());
adicionar.hidden = false;
filtros.addEventListener('submit', evento => evento.preventDefault());
buscaCliente.addEventListener('input', aplicarFiltros);
for (const campo of [filtroData, filtroBarbeiro, filtroServico]) campo.addEventListener('change', aplicarFiltros);
document.querySelector('#limpar-filtros').addEventListener('click', () => {
  filtros.reset();
  aplicarFiltros();
  buscaCliente.focus();
});
tentarFiltros.addEventListener('click', carregarOpcoesFiltros);
filtros.hidden = false;
document.querySelector('#tentar').addEventListener('click', () => {
  buscaCliente.focus();
  carregar();
});
carregar();
carregarOpcoesFiltros();

const url = new URL(window.location.href);
if (url.searchParams.has('novo')) {
  url.searchParams.delete('novo');
  history.replaceState(history.state, '', url);
  abrirFormulario();
}
