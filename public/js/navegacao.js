const sidebar = document.querySelector('.sidebar');
const botaoMenu = sidebar.querySelector('.menu-toggle');
const compacto = window.matchMedia('(max-width: 767px)');
const raiz = document.documentElement;
const borda = sidebar.querySelector('.sidebar-redimensionar');
const desktopAmplo = window.matchMedia('(min-width: 1024px)');
let larguraSidebar = parseInt(raiz.style.getPropertyValue('--sidebar-largura'), 10) || 248;
let arraste;
let aberto;

function atualizarMenu() {
  if (!aberto) finalizarArraste();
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

borda.setAttribute('aria-valuenow', larguraSidebar);

function definirLargura(largura) {
  larguraSidebar = Math.min(360, Math.max(220, Math.round(largura)));
  raiz.style.setProperty('--sidebar-largura', larguraSidebar + 'px');
  borda.setAttribute('aria-valuenow', larguraSidebar);
}

function salvarLargura() {
  try {
    localStorage.setItem('barberos-sidebar-largura', String(larguraSidebar));
  } catch {
    // A largura continua aplicada na página atual.
  }
}

function finalizarArraste() {
  if (!arraste) return;
  const { id, largura } = arraste;
  arraste = undefined;
  raiz.classList.remove('sidebar-redimensionando');
  if (borda.hasPointerCapture(id)) borda.releasePointerCapture(id);
  if (larguraSidebar !== largura) salvarLargura();
}

borda.addEventListener('pointerdown', evento => {
  if (!aberto || !desktopAmplo.matches || arraste || !evento.isPrimary ||
      evento.button !== 0 || evento.pointerType === 'touch') return;

  evento.preventDefault();
  borda.setPointerCapture(evento.pointerId);
  arraste = { id: evento.pointerId, x: evento.clientX, largura: larguraSidebar };
  raiz.classList.add('sidebar-redimensionando');
});

borda.addEventListener('pointermove', evento => {
  if (arraste?.id === evento.pointerId) {
    definirLargura(arraste.largura + evento.clientX - arraste.x);
  }
});

for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  borda.addEventListener(tipo, evento => {
    if (arraste?.id === evento.pointerId) finalizarArraste();
  });
}

desktopAmplo.addEventListener('change', finalizarArraste);
window.addEventListener('blur', finalizarArraste);

borda.addEventListener('dblclick', () => {
  definirLargura(248);
  salvarLargura();
});

borda.addEventListener('keydown', evento => {
  const larguras = { ArrowLeft: larguraSidebar - 10, ArrowRight: larguraSidebar + 10, Home: 220, End: 360, Enter: 248 };
  if (!Object.hasOwn(larguras, evento.key)) return;
  evento.preventDefault();
  definirLargura(larguras[evento.key]);
  salvarLargura();
});
