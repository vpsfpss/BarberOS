const sidebar = document.querySelector('.sidebar');
const botaoMenu = sidebar.querySelector('.menu-toggle');
const botaoSair = sidebar.querySelector('.logout-button');
const erroSair = sidebar.querySelector('.logout-error');
const compacto = window.matchMedia('(max-width: 767px)');
const raiz = document.documentElement;
let aberto;

function atualizarMenu() {
  raiz.classList.toggle('menu-compacto', !aberto);
  botaoMenu.setAttribute('aria-expanded', String(aberto));
  botaoMenu.setAttribute('aria-label', aberto ? 'Recolher menu' : 'Abrir menu');
}

function ajustarLargura() {
  aberto = !compacto.matches && raiz.dataset.menuDesktop !== 'recolhido';
  atualizarMenu();
}

botaoMenu.addEventListener('click', () => {
  aberto = !aberto;
  atualizarMenu();
  if (!compacto.matches) {
    raiz.dataset.menuDesktop = aberto ? 'expandido' : 'recolhido';
    try {
      localStorage.setItem('barberos-sidebar-recolhida', String(!aberto));
    } catch {
      // O botão continua funcionando na página atual.
    }
  }
});

sidebar.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && compacto.matches && aberto) {
    aberto = false;
    atualizarMenu();
    botaoMenu.focus();
  }
});

compacto.addEventListener('change', ajustarLargura);
ajustarLargura();

botaoSair.addEventListener('click', async () => {
  if (botaoSair.disabled) return;
  botaoSair.disabled = true;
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
  botaoSair.disabled = false;
  if (document.activeElement === document.body) botaoSair.focus();
});
botaoSair.hidden = false;
