const listaUsuarios = document.querySelector('#lista-usuarios');
const tabelaUsuarios = listaUsuarios.closest('table');
const estadoUsuarios = document.querySelector('#estado-usuarios');
const tentarUsuarios = document.querySelector('#recarregar-usuarios');
const pesquisaUsuario = document.querySelector('#pesquisa-usuario');
const filtroStatus = document.querySelector('#filtro-status');
const novoUsuario = document.querySelector('#novo-usuario');
const modalUsuario = document.querySelector('#modal-usuario');
const formUsuario = document.querySelector('#form-usuario');
const contextoUsuario = document.querySelector('#contexto-usuario');
const erroUsuario = document.querySelector('#erro-usuario');
const cancelarUsuario = document.querySelector('#cancelar-usuario');
const salvarUsuario = document.querySelector('#salvar-usuario');
const seletorBarbeiro = document.querySelector('#barbeiro-acesso');
const loginAcesso = document.querySelector('#login-acesso');
const semBarbeiros = document.querySelector('#sem-barbeiros');
const avisoAdmin = document.querySelector('#aviso-admin');
const { senha: senhaAcesso, limpar: limparSenhasAcesso, validar: validarSenhasAcesso } = configurarSenhas('acesso');
const camposModal = ['escolher-barbeiro', 'editar-login', 'editar-senhas'].map(id => document.getElementById(id));
const operacoes = {
  cadastro: { titulo: 'Novo usuário', botao: 'Criar conta', sucesso: 'Conta criada com sucesso.' },
  edicao: { titulo: 'Editar usuário', botao: 'Salvar usuário', sucesso: 'Nome de usuário atualizado.' },
  senha: { titulo: 'Redefinir senha', botao: 'Redefinir senha', sucesso: 'Senha redefinida com sucesso.' },
  desativar: { titulo: 'Desativar conta', botao: 'Desativar conta', sucesso: 'Conta desativada.' },
  ativar: { titulo: 'Ativar conta', botao: 'Ativar conta', sucesso: 'Conta ativada.' },
};

let usuarios = [];
let modo;
let contaSelecionada;
let origemModal;
let enviandoUsuario = false;
let consultaOpcoes;
let destinoBarbeiro = Number(new URLSearchParams(location.search).get('barbeiro'));

async function requisitarAdmin(url, opcoes) {
  const resposta = await fetchInterno(url, opcoes);
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || dados === null) {
    throw new Error(dados?.erro || 'Não foi possível concluir a operação. Tente novamente.');
  }
  return dados;
}

function normalizarPesquisa(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

function botaoConta(conta, acao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = acao === 'desativar' ? 'button-danger' : 'button-secondary';
  botao.textContent = { edicao: 'Editar', senha: 'Redefinir senha', ativar: 'Ativar', desativar: 'Desativar' }[acao];
  botao.setAttribute('aria-label', `${botao.textContent} · ${conta.usuario}`);
  botao.dataset.acao = acao;
  botao.addEventListener('click', () => abrirModalUsuario(acao, conta, botao));
  return botao;
}

function criarLinhaUsuario(conta) {
  const linha = document.createElement('tr');
  linha.id = `conta-${conta.id}`;
  linha.tabIndex = -1;
  const status = document.createElement('span');
  status.className = 'status-acesso';
  status.dataset.ativo = String(conta.ativo);
  status.textContent = conta.ativo ? 'Ativo' : 'Inativo';
  const acoes = document.createElement('div');
  if (conta.cargo === 'barbeiro') {
    acoes.className = 'record-actions';
    acoes.append(botaoConta(conta, 'edicao'), botaoConta(conta, 'senha'),
      botaoConta(conta, conta.ativo ? 'desativar' : 'ativar'));
  } else {
    acoes.className = 'text-sm muted';
    acoes.textContent = 'Conta protegida';
  }
  const campos = [
    ['Nome', conta.nome],
    ['Usuário', conta.usuario],
    ['Cargo', conta.cargo === 'admin' ? 'Administrador' : 'Barbeiro'],
    ['Barbeiro vinculado', conta.Barbeiro?.nome ?? '—'],
    ['Status', status],
    ['Ações', acoes],
  ];
  for (const [rotulo, valor] of campos) {
    const celula = linha.insertCell();
    celula.className = 'data-cell';
    const legenda = document.createElement('span');
    legenda.className = 'admin-cell-label';
    legenda.setAttribute('aria-hidden', 'true');
    legenda.textContent = rotulo;
    celula.append(legenda, valor);
  }
  return linha;
}

function renderizarUsuarios() {
  const busca = normalizarPesquisa(pesquisaUsuario.value.trim());
  const filtro = filtroStatus.value;
  const encontrados = usuarios.filter(conta => (
    (!filtro || conta.ativo === (filtro === 'ativo'))
    && [conta.nome, conta.usuario, conta.Barbeiro?.nome ?? ''].some(texto => normalizarPesquisa(texto).includes(busca))
  ));
  listaUsuarios.replaceChildren(...encontrados.map(criarLinhaUsuario));
  const ativos = usuarios.filter(conta => conta.ativo).length;
  document.querySelector('#total-usuarios').textContent = usuarios.length;
  document.querySelector('#total-ativos').textContent = ativos;
  document.querySelector('#total-inativos').textContent = usuarios.length - ativos;
  tabelaUsuarios.hidden = encontrados.length === 0;
  estadoUsuarios.hidden = !tabelaUsuarios.hidden;
  estadoUsuarios.textContent = usuarios.length ? 'Nenhum resultado encontrado.' : 'Nenhum usuário cadastrado.';
}

async function carregarUsuarios() {
  estadoUsuarios.hidden = false;
  estadoUsuarios.textContent = 'Carregando usuários…';
  delete estadoUsuarios.dataset.tipo;
  tabelaUsuarios.hidden = tentarUsuarios.parentElement.hidden = true;
  novoUsuario.disabled = pesquisaUsuario.disabled = filtroStatus.disabled = true;
  try {
    usuarios = await requisitarAdmin('/api/usuarios');
    renderizarUsuarios();
    novoUsuario.disabled = pesquisaUsuario.disabled = filtroStatus.disabled = false;
    if (destinoBarbeiro) {
      const vinculo = destinoBarbeiro;
      destinoBarbeiro = 0;
      history.replaceState(null, '', '/admin');
      const conta = usuarios.find(item => item.barbeiro_id === vinculo);
      if (conta) document.getElementById(`conta-${conta.id}`)?.focus();
      else abrirModalUsuario('cadastro', null, novoUsuario, vinculo);
    }
  } catch (erro) {
    estadoUsuarios.dataset.tipo = 'erro';
    estadoUsuarios.textContent = 'Não foi possível carregar os usuários.';
    tentarUsuarios.parentElement.hidden = false;
  }
}

function mostrarCampoModal(indice, visivel) {
  camposModal[indice].hidden = camposModal[indice].disabled = !visivel;
}

async function abrirModalUsuario(acao, conta, origem, barbeiroId) {
  modo = acao;
  contaSelecionada = conta;
  origemModal = origem;
  formUsuario.reset();
  limparSenhasAcesso();
  loginAcesso.setCustomValidity('');
  erroUsuario.hidden = semBarbeiros.hidden = true;
  salvarUsuario.hidden = false;
  salvarUsuario.disabled = acao === 'cadastro';
  document.querySelector('#titulo-usuario').textContent = operacoes[acao].titulo;
  salvarUsuario.textContent = operacoes[acao].botao;
  mostrarCampoModal(0, false);
  mostrarCampoModal(1, acao === 'edicao');
  mostrarCampoModal(2, acao === 'senha');

  if (acao === 'cadastro') {
    contextoUsuario.textContent = 'Carregando barbeiros disponíveis…';
    document.querySelector('label[for="senha-acesso"]').textContent = 'Senha inicial';
  } else if (acao === 'edicao') {
    contextoUsuario.textContent = `Barbeiro vinculado: ${conta.Barbeiro?.nome ?? conta.nome}`;
    loginAcesso.value = conta.usuario;
  } else if (acao === 'senha') {
    document.querySelector('label[for="senha-acesso"]').textContent = 'Nova senha';
    contextoUsuario.textContent = `Conta de ${conta.nome} (@${conta.usuario}). As sessões anteriores serão encerradas.`;
  } else if (acao === 'desativar') {
    contextoUsuario.textContent = `${conta.nome} (@${conta.usuario}) perderá o acesso e as sessões existentes serão encerradas. O cadastro e os agendamentos serão preservados.`;
  } else {
    contextoUsuario.textContent = `${conta.nome} (@${conta.usuario}) poderá voltar a entrar no sistema.`;
  }

  modalUsuario.showModal();
  if (acao === 'edicao') loginAcesso.focus();
  else if (acao === 'senha') senhaAcesso.focus();
  else cancelarUsuario.focus();
  if (acao !== 'cadastro') return;

  const consulta = new AbortController();
  consultaOpcoes = consulta;
  try {
    const [barbeiros, contasAtuais] = await Promise.all([
      requisitarAdmin('/api/barbeiros', { signal: consulta.signal }),
      requisitarAdmin('/api/usuarios', { signal: consulta.signal }),
    ]);
    if (consulta.signal.aborted) return;
    usuarios = contasAtuais;
    renderizarUsuarios();
    const vinculados = new Set(contasAtuais.map(usuario => usuario.barbeiro_id));
    const livres = barbeiros.filter(barbeiro => !vinculados.has(barbeiro.id));
    contextoUsuario.textContent = livres.length
      ? 'Selecione um barbeiro sem conta e defina as credenciais.'
      : 'Todos os barbeiros cadastrados já possuem conta, ou ainda não há barbeiros cadastrados.';
    semBarbeiros.hidden = livres.length > 0;
    salvarUsuario.hidden = !livres.length;
    if (!livres.length) return;
    seletorBarbeiro.replaceChildren(new Option('Selecione um barbeiro', ''));
    for (const barbeiro of livres) seletorBarbeiro.add(new Option(barbeiro.nome, barbeiro.id));
    seletorBarbeiro.value = livres.some(barbeiro => barbeiro.id === barbeiroId) ? String(barbeiroId) : '';
    camposModal.forEach((_, indice) => mostrarCampoModal(indice, true));
    salvarUsuario.disabled = false;
    if (document.activeElement === cancelarUsuario) seletorBarbeiro.focus();
  } catch (erro) {
    if (consulta.signal.aborted) return;
    contextoUsuario.textContent = 'Feche o modal e abra Novo usuário para tentar novamente.';
    erroUsuario.textContent = 'Não foi possível carregar os barbeiros disponíveis.';
    erroUsuario.hidden = false;
  }
}

formUsuario.addEventListener('submit', async evento => {
  evento.preventDefault();
  if (enviandoUsuario || salvarUsuario.disabled) return;
  const usuario = loginAcesso.value.trim();
  if (!camposModal[1].disabled) loginAcesso.setCustomValidity(usuario ? '' : 'Informe o nome de usuário.');
  if (!camposModal[2].disabled) validarSenhasAcesso();
  if (!formUsuario.reportValidity()) return;

  let url = '/api/usuarios';
  if (contaSelecionada) url += `/${contaSelecionada.id}`;
  let metodo = 'PATCH';
  let dados;
  if (modo === 'cadastro') {
    metodo = 'POST';
    dados = { barbeiro_id: Number(seletorBarbeiro.value), usuario, senha: senhaAcesso.value };
  } else if (modo === 'edicao') {
    metodo = 'PUT';
    dados = { usuario };
  } else if (modo === 'senha') {
    url += '/senha';
    dados = { senha: senhaAcesso.value };
  } else {
    url += '/status';
    dados = { ativo: modo === 'ativar' };
  }
  enviandoUsuario = true;
  salvarUsuario.disabled = cancelarUsuario.disabled = true;
  salvarUsuario.textContent = 'Salvando…';
  erroUsuario.hidden = true;
  try {
    const atualizada = await requisitarAdmin(url, {
      method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados),
    });
    if (modo === 'cadastro') usuarios.push(atualizada);
    else if (modo !== 'senha') usuarios = usuarios.map(item => item.id === atualizada.id ? atualizada : item);
    modalUsuario.close();
    avisoAdmin.textContent = operacoes[modo].sucesso;
    avisoAdmin.hidden = false;
    if (modo !== 'senha') renderizarUsuarios();
  } catch (erro) {
    erroUsuario.textContent = erro instanceof TypeError ? 'Falha de comunicação. Tente novamente.' : erro.message;
    erroUsuario.hidden = false;
    if (dados.senha !== undefined) {
      limparSenhasAcesso();
      senhaAcesso.focus();
    }
  } finally {
    enviandoUsuario = false;
    salvarUsuario.disabled = cancelarUsuario.disabled = false;
    salvarUsuario.textContent = operacoes[modo].botao;
  }
});

modalUsuario.addEventListener('cancel', evento => { if (enviandoUsuario) evento.preventDefault(); });
modalUsuario.addEventListener('close', () => {
  consultaOpcoes?.abort();
  formUsuario.reset();
  limparSenhasAcesso();
  const linha = contaSelecionada && document.getElementById(`conta-${contaSelecionada.id}`);
  const destino = origemModal?.isConnected ? origemModal : linha?.querySelector(`[data-acao="${modo}"]`) || linha || novoUsuario;
  destino.focus();
});
loginAcesso.addEventListener('input', () => loginAcesso.setCustomValidity(''));
cancelarUsuario.addEventListener('click', () => modalUsuario.close());
novoUsuario.addEventListener('click', () => abrirModalUsuario('cadastro', null, novoUsuario));
tentarUsuarios.addEventListener('click', carregarUsuarios);
pesquisaUsuario.addEventListener('input', renderizarUsuarios);
filtroStatus.addEventListener('change', renderizarUsuarios);
carregarUsuarios();
