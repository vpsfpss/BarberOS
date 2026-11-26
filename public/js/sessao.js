async function fetchInterno(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (resposta.status === 401) {
    window.location.replace('/login');
    throw new Error('Sessão encerrada. Entre novamente.');
  }
  return resposta;
}

window.addEventListener('pageshow', (evento) => {
  if (evento.persisted) window.location.reload();
});
