const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const modal = document.querySelector('#modal');
const formulario = document.querySelector('#formulario');
const nome = document.querySelector('#nome');
const especialidade = document.querySelector('#especialidade');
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

async function requisitar(caminho = '', opcoes = {}) {
  const resposta = await fetchInterno(`/api/barbeiros${caminho}`, opcoes);
  if (!resposta.ok) {
    if (resposta.status === 409) throw new Error('Este barbeiro possui agendamentos e não pode ser excluído.');
    const dados = await resposta.json().catch(() => ({}));
    throw new Error(dados.erro || 'Não foi possível concluir a operação. Tente novamente.');
  }
  return resposta.status === 204 ? null : resposta.json();
}

function mostrarAviso(texto, tipo = 'sucesso') {
  aviso.dataset.tipo = tipo;
  aviso.textContent = texto;
  aviso.hidden = false;
}

function abrirFormulario(barbeiro = null) {
  idEdicao = barbeiro ? barbeiro.id : null;
  formulario.reset();
  nome.setCustomValidity('');
  especialidade.setCustomValidity('');
  nome.value = barbeiro ? barbeiro.nome : '';
  especialidade.value = barbeiro ? barbeiro.especialidade : '';
  erroFormulario.hidden = true;
  document.querySelector('#titulo-modal').textContent = barbeiro ? 'Editar barbeiro' : 'Adicionar barbeiro';
  modal.showModal();
  nome.focus();
}

function criarItem(barbeiro) {
  const item = document.createElement('li');
  item.className = 'flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between';
  const informacoes = document.createElement('div');
  informacoes.className = 'min-w-0 flex-1';
  const titulo = document.createElement('h3');
  titulo.className = 'wrap-anywhere font-semibold';
  titulo.textContent = barbeiro.nome;
  const detalhe = document.createElement('p');
  detalhe.className = 'mt-1 wrap-anywhere text-sm muted';
  detalhe.textContent = barbeiro.especialidade;
  informacoes.append(titulo, detalhe);
  const acoes = document.createElement('div');
  acoes.className = 'record-actions';
  const editar = document.createElement('button');
  editar.className = 'button-secondary';
  editar.textContent = 'Editar';
  editar.setAttribute('aria-label', `Editar ${barbeiro.nome}`);
  editar.addEventListener('click', () => abrirFormulario(barbeiro));
  const excluir = document.createElement('button');
  excluir.className = 'button-danger';
  excluir.textContent = 'Excluir';
  excluir.setAttribute('aria-label', `Excluir ${barbeiro.nome}`);
  excluir.addEventListener('click', () => {
    idExclusao = barbeiro.id;
    document.querySelector('#nome-excluir').textContent = barbeiro.nome;
    erroExcluir.hidden = true;
    modalExcluir.showModal();
    cancelarExclusao.focus();
  });
  acoes.append(editar, excluir);
  item.append(informacoes, acoes);
  return item;
}

async function carregar() {
  delete estado.dataset.tipo;
  estado.hidden = false;
  estado.textContent = 'Carregando barbeiros…';
  tentarContainer.hidden = true;
  lista.replaceChildren();
  document.querySelector('#contador').textContent = '';
  try {
    const barbeiros = await requisitar();
    lista.replaceChildren(...barbeiros.map(criarItem));
    estado.hidden = barbeiros.length > 0;
    estado.textContent = 'Nenhum barbeiro cadastrado. Adicione o primeiro profissional da equipe.';
    document.querySelector('#contador').textContent = `${barbeiros.length} cadastrado(s)`;
  } catch (erro) {
    estado.dataset.tipo = 'erro';
    estado.textContent = 'Não foi possível carregar os barbeiros. Verifique sua conexão e tente novamente.';
    tentarContainer.hidden = false;
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (enviando) return;
  for (const campo of [nome, especialidade]) {
    campo.setCustomValidity(campo.value.trim() ? '' : 'Preencha este campo.');
  }
  if (!formulario.reportValidity()) return;
  enviando = true;
  salvar.disabled = cancelar.disabled = true;
  salvar.textContent = 'Salvando…';
  erroFormulario.hidden = true;
  try {
    await requisitar(idEdicao ? `/${idEdicao}` : '', {
      method: idEdicao ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: nome.value.trim(), especialidade: especialidade.value.trim() })
    });
    modal.close();
    mostrarAviso(idEdicao ? 'Barbeiro atualizado com sucesso.' : 'Barbeiro cadastrado com sucesso.');
    await carregar();
  } catch (erro) {
    erroFormulario.textContent = erro instanceof TypeError ? 'Falha de comunicação. Tente novamente.' : erro.message;
    erroFormulario.hidden = false;
  } finally {
    enviando = false;
    salvar.disabled = cancelar.disabled = false;
    salvar.textContent = 'Salvar barbeiro';
  }
});
[nome, especialidade].forEach(campo => campo.addEventListener('input', () => campo.setCustomValidity('')));
modal.addEventListener('cancel', evento => { if (enviando) evento.preventDefault(); });
cancelar.addEventListener('click', () => modal.close());
cancelarExclusao.addEventListener('click', () => modalExcluir.close());
modalExcluir.addEventListener('cancel', evento => {
  if (confirmarExclusao.disabled) evento.preventDefault();
});
confirmarExclusao.addEventListener('click', async () => {
  confirmarExclusao.disabled = cancelarExclusao.disabled = true;
  confirmarExclusao.textContent = 'Excluindo…';
  erroExcluir.hidden = true;
  try {
    await requisitar(`/${idExclusao}`, { method: 'DELETE' });
    modalExcluir.close();
    mostrarAviso('Barbeiro excluído com sucesso.');
    await carregar();
    document.querySelector('#adicionar').focus();
  } catch (erro) {
    erroExcluir.textContent = erro instanceof TypeError ? 'Falha de comunicação. Verifique sua conexão e tente novamente.' : erro.message;
    erroExcluir.hidden = false;
  } finally {
    confirmarExclusao.disabled = cancelarExclusao.disabled = false;
    confirmarExclusao.textContent = 'Excluir barbeiro';
    if (modalExcluir.open) confirmarExclusao.focus();
  }
});
document.querySelector('#adicionar').addEventListener('click', () => abrirFormulario());
document.querySelector('#tentar').addEventListener('click', carregar);
carregar();
