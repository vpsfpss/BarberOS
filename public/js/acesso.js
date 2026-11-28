function tamanhoSenhaEmBytes(senha) {
  return new TextEncoder().encode(senha).length;
}

function configurarSenhas(prefixo, ...camposAdicionais) {
  const senha = document.getElementById(`senha-${prefixo}`);
  const confirmacao = document.getElementById(`confirmacao-${prefixo}`);
  const sufixo = prefixo === 'acesso' ? '' : `-${prefixo}`;
  const mostrar = document.getElementById(`mostrar-senhas${sufixo}`);
  const campos = [senha, confirmacao, ...camposAdicionais];

  function atualizarVisibilidade() {
    for (const campo of campos) campo.type = mostrar.checked ? 'text' : 'password';
  }

  function limpar() {
    for (const campo of campos) {
      campo.value = '';
      campo.setCustomValidity('');
    }
    mostrar.checked = false;
    atualizarVisibilidade();
  }

  function validar() {
    senha.setCustomValidity([...senha.value].length >= 8 && tamanhoSenhaEmBytes(senha.value) <= 72
      ? '' : 'Use pelo menos 8 caracteres e até 72 bytes.');
    confirmacao.setCustomValidity(senha.value === confirmacao.value ? '' : 'As senhas devem ser iguais.');
  }

  mostrar.addEventListener('change', atualizarVisibilidade);
  for (const campo of campos) {
    campo.addEventListener('input', () => {
      for (const campo of campos) campo.setCustomValidity('');
    });
  }

  return { senha, limpar, validar };
}
