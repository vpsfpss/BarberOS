(() => {
  const chaveTema = 'barberos-tema';
  const raiz = document.documentElement;

  try {
    if (localStorage.getItem(chaveTema) === 'dark') raiz.dataset.theme = 'dark';
  } catch {
    // Continua com o tema claro quando o armazenamento está indisponível.
  }

  try {
    raiz.dataset.menuDesktop = localStorage.getItem('barberos-sidebar-recolhida') === 'true'
      ? 'recolhido'
      : 'expandido';
  } catch {
    // O desktop inicia expandido quando o armazenamento está indisponível.
  }
  raiz.classList.toggle('menu-compacto',
    window.matchMedia('(max-width: 767px)').matches || raiz.dataset.menuDesktop === 'recolhido');

  try {
    const largura = Number(localStorage.getItem('barberos-sidebar-largura'));
    if (Number.isInteger(largura) && largura >= 220 && largura <= 360) {
      raiz.style.setProperty('--sidebar-largura', largura + 'px');
    }
  } catch {
    // O CSS aplica a largura padrão.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const botoes = document.querySelectorAll('.theme-toggle');

    function atualizarBotoes() {
      const rotulo = raiz.dataset.theme === 'dark'
        ? 'Ativar tema claro'
        : 'Ativar tema escuro';

      for (const botao of botoes) {
        botao.setAttribute('aria-label', rotulo);
        botao.querySelector('.theme-tooltip').textContent = rotulo;
      }
    }

    for (const botao of botoes) {
      botao.addEventListener('click', () => {
        const tema = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
        raiz.dataset.theme = tema;
        atualizarBotoes();
        try {
          localStorage.setItem(chaveTema, tema);
        } catch {
          // A mudança continua válida nesta página.
        }
      });
      botao.hidden = false;
    }
    atualizarBotoes();
  });
})();
