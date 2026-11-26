(() => {
  const formulario = document.getElementById('login-form');
  const senha = document.getElementById('senha');
  const alternarSenha = document.getElementById('alternar-senha');
  const [iconeMostrar, iconeOcultar] = alternarSenha.querySelectorAll('svg');
  const aviso = document.getElementById('login-error');
  const entrar = document.getElementById('login-submit');
  const mensagens = {
    400: 'Informe um usuário e uma senha válidos.',
    401: 'Usuário ou senha inválidos.',
    429: 'Muitas tentativas de login. Tente novamente mais tarde.'
  };
  const erroComunicacao = 'Não foi possível acessar o servidor. Tente novamente.';

  alternarSenha.addEventListener('click', () => {
    const mostrar = senha.type === 'password';
    senha.type = mostrar ? 'text' : 'password';
    alternarSenha.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    iconeMostrar.toggleAttribute('hidden', mostrar);
    iconeOcultar.toggleAttribute('hidden', !mostrar);
  });
  alternarSenha.hidden = false;

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (entrar.disabled) return;

    const { usuario, senha } = Object.fromEntries(new FormData(formulario));
    entrar.disabled = true;
    formulario.setAttribute('aria-busy', 'true');
    aviso.textContent = '';

    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, senha }),
        signal: AbortSignal.timeout(12000)
      });
      if (resposta.status === 200) {
        formulario.reset();
        window.location.replace('/');
        return;
      }
      aviso.textContent = mensagens[resposta.status] || erroComunicacao;
    } catch {
      aviso.textContent = erroComunicacao;
    }

    formulario.setAttribute('aria-busy', 'false');
    entrar.disabled = false;
    if (document.activeElement === document.body) entrar.focus();
  });
  entrar.disabled = false;
})();
