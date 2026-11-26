(() => {
  const formulario = document.getElementById('login-form');
  const senha = document.getElementById('senha');
  const alternarSenha = document.getElementById('alternar-senha');
  const [iconeMostrar, iconeOcultar] = alternarSenha.querySelectorAll('svg');
  const aviso = document.getElementById('login-error');

  alternarSenha.addEventListener('click', () => {
    const mostrar = senha.type === 'password';
    senha.type = mostrar ? 'text' : 'password';
    alternarSenha.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
    iconeMostrar.toggleAttribute('hidden', mostrar);
    iconeOcultar.toggleAttribute('hidden', !mostrar);
  });
  alternarSenha.hidden = false;

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    aviso.textContent = 'O envio das credenciais ainda não está disponível.';
  });
  document.getElementById('login-submit').disabled = false;
})();
