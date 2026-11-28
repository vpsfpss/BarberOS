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
const adicionar = document.querySelector('#adicionar');
const configurarAcesso = document.querySelector('#configurar-acesso');
const criarAcesso = document.querySelector('#criar-acesso');
const credenciaisBarbeiro = document.querySelector('#credenciais-barbeiro');
const loginAcesso = document.querySelector('#login-acesso');
const avisoAcessos = document.querySelector('#aviso-acessos');
const { senha: senhaAcesso, limpar: limparSenhasAcesso, validar: validarSenhasAcesso } = configurarSenhas('acesso');
let idEdicao = null;
let idExclusao = null;
let enviando = false;
let origemFormulario;

async function requisitar(caminho = '', opcoes = {}) {
  const resposta = await fetchInterno(`/api/barbeiros${caminho}`, opcoes);
  if (!resposta.ok) {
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

function atualizarCamposAcesso() {
  credenciaisBarbeiro.hidden = credenciaisBarbeiro.disabled = configurarAcesso.hidden || !criarAcesso.checked;
  if (credenciaisBarbeiro.disabled) limparSenhasAcesso();
}

function abrirFormulario(barbeiro = null, origem = adicionar) {
  idEdicao = barbeiro ? barbeiro.id : null;
  origemFormulario = origem;
  formulario.reset();
  loginAcesso.setCustomValidity('');
  configurarAcesso.hidden = Boolean(barbeiro);
  atualizarCamposAcesso();
  nome.setCustomValidity('');
  especialidade.setCustomValidity('');
  nome.value = barbeiro ? barbeiro.nome : '';
  especialidade.value = barbeiro ? barbeiro.especialidade : '';
  erroFormulario.hidden = true;
  document.querySelector('#titulo-modal').textContent = barbeiro ? 'Editar barbeiro' : 'Adicionar barbeiro';
  modal.showModal();
  nome.focus();
}

function criarItem(barbeiro, contas) {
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
  editar.dataset.editar = barbeiro.id;
  editar.textContent = 'Editar';
  editar.setAttribute('aria-label', `Editar ${barbeiro.nome}`);
  editar.addEventListener('click', () => abrirFormulario(barbeiro, editar));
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
  if (contas) {
    const conta = contas.get(barbeiro.id);
    const status = document.createElement('span');
    status.className = 'status-acesso mt-2';
    status.dataset.ativo = String(conta?.ativo ?? false);
    status.textContent = conta ? (conta.ativo ? 'Conta ativa' : 'Conta inativa') : 'Sem conta';
    informacoes.append(status);
    const acesso = document.createElement('a');
    acesso.className = 'button-secondary';
    acesso.href = `/admin?barbeiro=${barbeiro.id}`;
    acesso.textContent = conta ? 'Gerenciar acesso' : 'Criar acesso';
    acesso.setAttribute('aria-label', `${acesso.textContent} · ${barbeiro.nome}`);
    acoes.append(acesso);
  }
  acoes.append(editar, excluir);
  item.append(informacoes, acoes);
  return item;
}

async function carregar() {
  delete estado.dataset.tipo;
  estado.hidden = false;
  estado.textContent = 'Carregando barbeiros…';
  tentarContainer.hidden = true;
  avisoAcessos.hidden = true;
  lista.replaceChildren();
  document.querySelector('#contador').textContent = '';
  try {
    const [barbeiros, contas] = await Promise.all([
      requisitar(),
      fetchInterno('/api/usuarios').then(resposta => resposta.ok ? resposta.json() : null).catch(() => null),
    ]);
    const vinculadas = contas && new Map(contas.filter(conta => conta.barbeiro_id).map(conta => [conta.barbeiro_id, conta]));
    avisoAcessos.hidden = Boolean(contas);
    lista.replaceChildren(...barbeiros.map(barbeiro => criarItem(barbeiro, vinculadas)));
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
  const dados = { nome: nome.value.trim(), especialidade: especialidade.value.trim() };
  if (!credenciaisBarbeiro.disabled) {
    const usuario = loginAcesso.value.trim();
    loginAcesso.setCustomValidity(usuario ? '' : 'Informe o nome de usuário.');
    validarSenhasAcesso();
    dados.acesso = { usuario, senha: senhaAcesso.value };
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
      body: JSON.stringify(dados)
    });
    modal.close();
    mostrarAviso(idEdicao ? 'Barbeiro atualizado com sucesso.'
      : dados.acesso ? 'Barbeiro e conta de acesso cadastrados.' : 'Barbeiro cadastrado com sucesso.');
    await carregar();
    if (idEdicao) {
      const atual = lista.querySelector(`[data-editar="${idEdicao}"]`);
      (atual || adicionar).focus();
    }
  } catch (erro) {
    erroFormulario.textContent = erro instanceof TypeError ? 'Falha de comunicação. Tente novamente.' : erro.message;
    erroFormulario.hidden = false;
    if (dados.acesso) {
      limparSenhasAcesso();
      senhaAcesso.focus();
    }
  } finally {
    enviando = false;
    salvar.disabled = cancelar.disabled = false;
    salvar.textContent = 'Salvar barbeiro';
  }
});
[nome, especialidade, loginAcesso].forEach(campo => campo.addEventListener('input', () => campo.setCustomValidity('')));
criarAcesso.addEventListener('change', atualizarCamposAcesso);
modal.addEventListener('close', () => {
  limparSenhasAcesso();
  if (origemFormulario?.isConnected) origemFormulario.focus();
});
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
adicionar.addEventListener('click', () => abrirFormulario());
document.querySelector('#tentar').addEventListener('click', carregar);
document.querySelector('#tentar-acessos').addEventListener('click', carregar);
carregar();
