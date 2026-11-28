const lista = document.querySelector('#proximos-agendamentos');
const tabela = document.querySelector('#tabela-proximos');
const modeloLinha = document.querySelector('#linha-proximo-agendamento');
const estado = document.querySelector('#estado-dashboard');
const tentar = document.querySelector('#tentar-dashboard');

function preencherDashboard(dados) {
  document.querySelector('#agendamentos-hoje').textContent = dados.agendamentos_hoje;
  document.querySelector('#total-barbeiros').textContent = dados.total_barbeiros;
  document.querySelector('#total-servicos').textContent = dados.total_servicos;

  const linhas = dados.proximos_agendamentos.map(agendamento => {
    const linha = modeloLinha.content.cloneNode(true);
    const valores = [
      agendamento.cliente_nome,
      agendamento.barbeiro_nome,
      agendamento.servico_nome,
      agendamento.data.split('-').reverse().join('/'),
      agendamento.horario.slice(0, 5),
    ];
    linha.querySelectorAll('[data-valor]').forEach((celula, indice) => {
      celula.textContent = valores[indice];
    });
    return linha;
  });

  lista.replaceChildren(...linhas);
  tabela.hidden = linhas.length === 0;
  estado.textContent = linhas.length ? 'Dados do dashboard carregados.' : 'Nenhum próximo agendamento.';
  estado.classList.toggle('sr-only', linhas.length > 0);
}

async function carregarDashboard() {
  tentar.hidden = true;
  delete estado.dataset.tipo;
  estado.textContent = 'Carregando dados do dashboard…';

  try {
    const resposta = await fetchInterno('/api/dashboard', { signal: AbortSignal.timeout(12000) });
    if (!resposta.ok) throw new Error();
    preencherDashboard(await resposta.json());
  } catch {
    estado.dataset.tipo = 'erro';
    estado.textContent = 'Não foi possível carregar os dados do dashboard.';
    tentar.hidden = false;
  }
}

const botaoTentar = tentar.querySelector('button');
botaoTentar.addEventListener('click', async () => {
  estado.focus();
  await carregarDashboard();
  if (document.activeElement === estado && !tentar.hidden) botaoTentar.focus();
  else if (document.activeElement === estado && !tabela.hidden) {
    document.querySelector('.dashboard-all-link').focus();
  }
});

carregarDashboard();
