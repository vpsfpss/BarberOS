const sidebar = document.querySelector('.sidebar');
const botaoMenu = sidebar.querySelector('.menu-toggle');
const compacto = window.matchMedia('(max-width: 767px)');
let aberto;

function atualizarMenu() {
  sidebar.classList.toggle('menu-aberto', aberto);
  sidebar.classList.toggle('menu-compacto', !aberto);
  botaoMenu.setAttribute('aria-expanded', String(aberto));
  botaoMenu.setAttribute('aria-label', aberto ? 'Recolher menu' : 'Abrir menu');
}

function ajustarLargura() {
  aberto = !compacto.matches;
  atualizarMenu();
}

botaoMenu.addEventListener('click', () => {
  aberto = !aberto;
  atualizarMenu();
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
