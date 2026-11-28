const lista = document.querySelector('#lista');
const estado = document.querySelector('#estado');
const tabela = document.querySelector('#tabela');
const contador = document.querySelector('#contador');
const tentarContainer = document.querySelector('#tentar-container');
const colunas = tabela.querySelectorAll('th');

function criarLinha(agendamento) {
  const linha = document.createElement('tr');
  linha.setAttribute('role', 'row');
  const valores = [
    agendamento.cliente_nome,
    agendamento.Barbeiro?.nome,
    agendamento.Servico?.nome,
    agendamento.data.split('-').reverse().join('/'),
    agendamento.horario.slice(0, 5),
  ];

  for (const [indice, valor] of valores.entries()) {
    const celula = document.createElement('td');
    celula.className = 'data-cell';
    celula.setAttribute('role', 'cell');
    const rotulo = document.createElement('span');
    rotulo.className = 'appointment-cell-label';
    rotulo.setAttribute('aria-hidden', 'true');
    rotulo.textContent = colunas[indice].textContent;
    celula.append(rotulo, valor ?? '—');
    linha.append(celula);
  }

  return linha;
}

async function carregar() {
  delete estado.dataset.tipo;
  estado.hidden = false;
  estado.textContent = 'Carregando agendamentos…';
  tentarContainer.hidden = true;
  tabela.hidden = true;
  contador.textContent = '';

  try {
    const resposta = await fetchInterno('/api/agendamentos/detalhados', { signal: AbortSignal.timeout(12000) });
    if (!resposta.ok) throw new Error('Falha ao consultar agendamentos.');
    const agendamentos = await resposta.json();
    if (!Array.isArray(agendamentos)) throw new Error('Resposta inválida.');

    if (agendamentos.length === 0) {
      estado.textContent = 'Nenhum agendamento encontrado.';
      return;
    }

    const linhas = document.createDocumentFragment();
    for (const agendamento of agendamentos) linhas.append(criarLinha(agendamento));
    lista.replaceChildren(linhas);
    contador.textContent = agendamentos.length === 1 ? '1 resultado' : `${agendamentos.length} resultados`;
    estado.hidden = true;
    tabela.hidden = false;
  } catch {
    estado.dataset.tipo = 'erro';
    estado.textContent = 'Não foi possível carregar os agendamentos. Tente novamente.';
    tentarContainer.hidden = false;
  }
}

document.querySelector('#tentar').addEventListener('click', carregar);
carregar();
