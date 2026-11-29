const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const tabela = document.querySelector('#tabela');
const modal = document.querySelector('#modal');
const formulario = document.querySelector('#formulario');
const nome = document.querySelector('#nome');
const preco = document.querySelector('#preco');
const duracao = document.querySelector('#duracao');
const salvar = document.querySelector('#salvar');
const cancelar = document.querySelector('#cancelar');
const erroFormulario = document.querySelector('#erro-formulario');
const aviso = document.querySelector('#aviso');
const tentarContainer = document.querySelector('#tentar-container');
const modalExcluir = document.querySelector('#modal-excluir');
const erroExcluir = document.querySelector('#erro-excluir');
const cancelarExclusao = document.querySelector('#cancelar-exclusao');
const confirmarExclusao = document.querySelector('#confirmar-exclusao');
let idEdicao = null;
let idExclusao = null;
let enviando = false;
let excluindo = false;

async function requisitar(caminho = '', opcoes = {}) {
  const resposta = await fetchInterno(`/api/servicos${caminho}`, opcoes);
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => ({}));
    throw new Error(dados.erro || 'Não foi possível concluir a operação. Tente novamente.');
  }
  return resposta.status === 204 ? null : resposta.json();
}

function mensagemErro(erro) {
  return erro instanceof TypeError ? 'Falha de comunicação. Verifique sua conexão e tente novamente.' : erro.message;
}

function mostrarAviso(texto, tipo = 'sucesso') {
  aviso.dataset.tipo = tipo;
  aviso.textContent = texto;
  aviso.hidden = false;
}

function abrirFormulario(servico = null) {
  idEdicao = servico ? servico.id : null;
  formulario.reset();
  nome.setCustomValidity('');
  if (servico) {
    nome.value = servico.nome;
    preco.value = servico.preco;
    duracao.value = servico.duracao;
  }
  erroFormulario.hidden = true;
  document.querySelector('#titulo-modal').textContent = servico ? 'Editar serviço' : 'Novo serviço';
  modal.showModal();
  nome.focus();
}

function criarLinha(servico) {
  const linha = document.createElement('tr');
  const precoFormatado = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(servico.preco);
  for (const [rotulo, valor] of [['Nome', servico.nome], ['Preço', precoFormatado], ['Duração', `${servico.duracao} min`]]) {
    const celula = document.createElement('td');
    celula.className = 'data-cell';
    const legenda = document.createElement('span');
    legenda.className = 'service-cell-label';
    legenda.setAttribute('aria-hidden', 'true');
    legenda.textContent = rotulo;
    celula.append(legenda, valor);
    linha.append(celula);
  }
  const acoes = document.createElement('td');
  acoes.className = 'data-cell';
  const botoes = document.createElement('div');
  botoes.className = 'record-actions';
  const editar = document.createElement('button');
  editar.className = 'button-secondary';
  editar.textContent = 'Editar';
  editar.setAttribute('aria-label', `Editar ${servico.nome}`);
  editar.addEventListener('click', async () => {
    editar.disabled = true;
    try { abrirFormulario(await requisitar(`/${servico.id}`)); }
    catch (erro) { mostrarAviso(mensagemErro(erro), 'erro'); }
    finally { editar.disabled = false; }
  });
  const excluir = document.createElement('button');
  excluir.className = 'button-danger';
  excluir.textContent = 'Excluir';
  excluir.setAttribute('aria-label', `Excluir ${servico.nome}`);
  excluir.addEventListener('click', () => {
    idExclusao = servico.id;
    document.querySelector('#nome-excluir').textContent = servico.nome;
    erroExcluir.hidden = true;
    modalExcluir.showModal();
    cancelarExclusao.focus();
  });
  botoes.append(editar, excluir);
  acoes.append(botoes);
  linha.append(acoes);
  return linha;
}

async function carregar() {
  delete estado.dataset.tipo;
  estado.hidden = false;
  estado.textContent = 'Carregando serviços…';
  tentarContainer.hidden = true;
  tabela.hidden = true;
  lista.replaceChildren();
  document.querySelector('#contador').textContent = '';
  try {
    const servicos = await requisitar();
    lista.replaceChildren(...servicos.map(criarLinha));
    estado.hidden = servicos.length > 0;
    tabela.hidden = servicos.length === 0;
    estado.textContent = 'Nenhum serviço cadastrado. Adicione o primeiro serviço.';
    document.querySelector('#contador').textContent = `${servicos.length} cadastrado(s)`;
  } catch (erro) {
    estado.dataset.tipo = 'erro';
    estado.textContent = 'Não foi possível carregar os serviços. Verifique sua conexão e tente novamente.';
    tentarContainer.hidden = false;
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (enviando) return;
  nome.setCustomValidity(nome.value.trim() ? '' : 'Preencha este campo.');
  if (!formulario.reportValidity()) return;
  enviando = true;
  salvar.disabled = cancelar.disabled = true;
  salvar.textContent = 'Salvando…';
  erroFormulario.hidden = true;
  try {
    await requisitar(idEdicao ? `/${idEdicao}` : '', {
      method: idEdicao ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: nome.value.trim(), preco: Number(preco.value), duracao: Number(duracao.value) })
    });
    modal.close();
    mostrarAviso(idEdicao ? 'Serviço atualizado com sucesso.' : 'Serviço cadastrado com sucesso.');
    await carregar();
  } catch (erro) {
    erroFormulario.textContent = mensagemErro(erro);
    erroFormulario.hidden = false;
  } finally {
    enviando = false;
    salvar.disabled = cancelar.disabled = false;
    salvar.textContent = 'Salvar serviço';
  }
});

confirmarExclusao.addEventListener('click', async () => {
  if (excluindo) return;
  excluindo = true;
  confirmarExclusao.disabled = cancelarExclusao.disabled = true;
  erroExcluir.hidden = true;
  try {
    await requisitar(`/${idExclusao}`, { method: 'DELETE' });
    modalExcluir.close();
    mostrarAviso('Serviço excluído com sucesso.');
    await carregar();
  } catch (erro) {
    erroExcluir.textContent = mensagemErro(erro);
    erroExcluir.hidden = false;
  } finally {
    excluindo = false;
    confirmarExclusao.disabled = cancelarExclusao.disabled = false;
  }
});

nome.addEventListener('input', () => nome.setCustomValidity(''));
modal.addEventListener('cancel', evento => { if (enviando) evento.preventDefault(); });
modalExcluir.addEventListener('cancel', evento => { if (excluindo) evento.preventDefault(); });
cancelar.addEventListener('click', () => modal.close());
cancelarExclusao.addEventListener('click', () => modalExcluir.close());
document.querySelector('#adicionar').addEventListener('click', () => abrirFormulario());
document.querySelector('#tentar').addEventListener('click', carregar);
carregar();
