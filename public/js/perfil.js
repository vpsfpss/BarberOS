(() => {
  const perfil = document.getElementById('perfil');
  const botao = document.getElementById('perfil-botao');
  const menu = document.getElementById('perfil-menu');
  const sair = document.getElementById('perfil-sair');
  const erroSair = document.getElementById('perfil-erro-sair');
  const informacoes = document.getElementById('perfil-informacoes');
  const carregamento = document.getElementById('perfil-carregamento');
  const dadosPerfil = document.getElementById('perfil-dados');
  const erroInformacoes = document.getElementById('perfil-erro-informacoes');
  const tentar = document.getElementById('perfil-tentar-informacoes');
  const modalSenha = document.getElementById('perfil-senha');
  const formSenha = document.getElementById('perfil-form-senha');
  const camposSenha = document.getElementById('perfil-campos-senha');
  const senhaAtual = document.getElementById('perfil-senha-atual');
  const salvarSenha = document.getElementById('perfil-salvar-senha');
  const cancelarSenha = document.getElementById('perfil-cancelar-senha');
  const erroSenha = document.getElementById('perfil-erro-senha');
  const estadoSenha = document.getElementById('perfil-estado-senha');
  const senhas = configurarSenhas('perfil', senhaAtual);
  let consultaPerfil;

  function fecharMenu(devolverFoco = false) {
    menu.hidden = true;
    botao.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botao.focus();
  }

  botao.addEventListener('click', () => {
    if (!menu.hidden) return fecharMenu(true);
    menu.hidden = false;
    botao.setAttribute('aria-expanded', 'true');
    menu.querySelector('button').focus();
  });

  document.addEventListener('click', evento => {
    if (!menu.hidden && !perfil.contains(evento.target)) {
      fecharMenu(menu.contains(document.activeElement));
    }
  });

  perfil.addEventListener('focusout', evento => {
    if (!menu.hidden && evento.relatedTarget && !perfil.contains(evento.relatedTarget)) fecharMenu();
  });

  perfil.addEventListener('keydown', evento => {
    if (evento.key !== 'Escape' || menu.hidden) return;
    evento.preventDefault();
    evento.stopPropagation();
    fecharMenu(true);
  });

  function mostrarErro(elemento, mensagem) {
    elemento.hidden = !mensagem;
    elemento.textContent = mensagem;
  }

  async function carregarInformacoes() {
    consultaPerfil?.abort();
    const consulta = new AbortController();
    consultaPerfil = consulta;
    if (document.activeElement === tentar) informacoes.querySelector('[autofocus]').focus();
    dadosPerfil.hidden = tentar.hidden = true;
    mostrarErro(erroInformacoes, '');
    carregamento.textContent = 'Carregando informações…';

    try {
      const resposta = await fetchInterno('/api/auth/me', {
        signal: AbortSignal.any([consulta.signal, AbortSignal.timeout(12000)]),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (consulta.signal.aborted) return;
      if (!resposta.ok) {
        mostrarErro(erroInformacoes, dados.erro || 'Não foi possível carregar suas informações.');
        tentar.hidden = false;
        return;
      }

      const campos = {
        nome: dados.nome,
        usuario: dados.usuario,
        cargo: dados.cargo === 'admin' ? 'Administrador' : 'Barbeiro',
        ativo: dados.ativo ? 'Ativa' : 'Inativa',
        barbeiro: dados.barbeiro?.nome,
        especialidade: dados.barbeiro?.especialidade,
      };
      for (const campo of dadosPerfil.querySelectorAll('[data-conta]')) {
        campo.textContent = campos[campo.dataset.conta] ?? '';
      }
      for (const linha of dadosPerfil.querySelectorAll('[data-vinculo]')) linha.hidden = !dados.barbeiro;
      dadosPerfil.hidden = false;
    } catch {
      if (consulta.signal.aborted) return;
      mostrarErro(erroInformacoes, 'Não foi possível carregar suas informações. Verifique a conexão.');
      tentar.hidden = false;
    } finally {
      if (!consulta.signal.aborted) carregamento.textContent = '';
    }
  }

  menu.addEventListener('click', evento => {
    const opcao = evento.target.closest('button, a');
    if (!opcao) return;
    fecharMenu(true);
    if (!opcao.dataset.modalPerfil) return;
    const modal = document.getElementById(opcao.dataset.modalPerfil);
    modal.showModal();
    if (modal === informacoes) carregarInformacoes();
  });

  tentar.addEventListener('click', carregarInformacoes);
  for (const modal of [informacoes, modalSenha]) {
    modal.addEventListener('keydown', evento => {
      if (evento.key === 'Escape') evento.stopPropagation();
    });
  }
  informacoes.addEventListener('close', () => {
    consultaPerfil?.abort();
    botao.focus();
  });

  function limparFormularioSenha() {
    senhas.limpar();
    mostrarErro(erroSenha, '');
  }

  cancelarSenha.addEventListener('click', () => {
    limparFormularioSenha();
    modalSenha.close();
  });
  modalSenha.addEventListener('cancel', evento => {
    if (salvarSenha.disabled) evento.preventDefault();
    else limparFormularioSenha();
  });
  modalSenha.addEventListener('close', () => {
    limparFormularioSenha();
    botao.focus();
  });

  function validarAlteracao() {
    senhas.validar();
    if (!senhaAtual.value) senhaAtual.setCustomValidity('Informe a senha atual.');
    else if (tamanhoSenhaEmBytes(senhaAtual.value) > 72) {
      senhaAtual.setCustomValidity('A senha atual deve ter até 72 bytes.');
    } else if (senhas.senha.validity.valid && senhas.senha.value === senhaAtual.value) {
      senhas.senha.setCustomValidity('A nova senha deve ser diferente da senha atual.');
    }

    const invalido = camposSenha.querySelector('input:invalid');
    if (!invalido) return true;
    mostrarErro(erroSenha, invalido.validationMessage);
    invalido.focus();
    return false;
  }

  function atualizarEnvio(enviando, mensagem = '') {
    camposSenha.disabled = salvarSenha.disabled = cancelarSenha.disabled = enviando;
    estadoSenha.hidden = !mensagem;
    estadoSenha.textContent = mensagem;
    if (enviando) estadoSenha.focus();
  }

  formSenha.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (salvarSenha.disabled || !validarAlteracao()) return;
    mostrarErro(erroSenha, '');
    atualizarEnvio(true, 'Alterando senha…');
    try {
      const resposta = await fetchInterno('/api/auth/senha', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senhaAtual: senhaAtual.value, novaSenha: senhas.senha.value }),
        signal: AbortSignal.timeout(12000),
      });
      const dados = await resposta.json().catch(() => ({}));
      if (resposta.ok) {
        senhas.limpar();
        estadoSenha.textContent = dados.mensagem ?? 'Senha alterada com sucesso. Entre novamente com sua nova senha.';
        window.setTimeout(() => window.location.replace('/login'), 1800);
        return;
      }
      mostrarErro(erroSenha, dados.erro || 'Não foi possível alterar a senha. Tente novamente.');
    } catch {
      mostrarErro(erroSenha, 'Não foi possível confirmar a alteração. Verifique a conexão.');
    }
    atualizarEnvio(false);
    senhas.limpar();
    senhaAtual.focus();
  });

  sair.addEventListener('click', async () => {
    if (sair.disabled) return;
    sair.disabled = true;
    erroSair.textContent = '';
    try {
      const resposta = await fetch('/api/auth/logout', { method: 'POST', signal: AbortSignal.timeout(12000) });
      if (resposta.status === 204) {
        window.location.replace('/login');
        return;
      }
    } catch {
      // Uma falha de comunicação não confirma o encerramento da sessão.
    }
    erroSair.textContent = 'Não foi possível sair. Tente novamente.';
    sair.disabled = false;
  });
})();
