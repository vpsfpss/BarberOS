# BarberTime

Projeto acadêmico de quatro estudantes do 3º semestre de Análise e Desenvolvimento de Sistemas. A aplicação usa o nome visual BarberOS e organiza a gestão interna de uma barbearia.

## O que já existe

- Estrutura MVC com Node.js, Express, EJS e JavaScript.
- MySQL com os models Sequelize Barbeiro, Servico e Agendamento e seus relacionamentos.
- Conexão automática com MySQL antes de iniciar o servidor, sem criar tabelas automaticamente.
- API REST de barbeiros em `/api/barbeiros`, com listagem, consulta por ID, cadastro, edição e exclusão.
- Página `/barbeiros`, com formulário de cadastro e edição, confirmação de exclusão e atualização da lista por Fetch API.
- Interface escura e responsiva com Tailwind CSS v4. A página inicial direciona para Barbeiros.

Barbeiros com agendamentos vinculados não podem ser excluídos. Dashboard, serviços, agendamentos e autenticação ainda não estão disponíveis na interface.

## Instalação e execução

Requer Node.js 20 ou superior, npm e MySQL disponível.

```sh
npm install
```

Copie `.env.example` para `.env` e configure `PORT` e as variáveis `DB_*` conforme seu banco local. O banco deve ser preparado com `banco.sql` pelo MySQL Workbench; os models não criam as tabelas. Confira se `DB_NAME` corresponde ao banco criado pelo SQL.

```sh
npm run build:css
npm run dev
```

Abra `http://localhost:3000/barbeiros`, usando a porta configurada no `.env`. Use Adicionar barbeiro para cadastrar e os botões da lista para editar ou excluir. Em outro terminal, `npm run watch:css` recompila o CSS durante alterações. Para iniciar sem nodemon, use `npm start`.

O servidor só fica disponível após validar a conexão com MySQL. Se a conexão falhar, confira as variáveis do `.env` e o serviço MySQL.

## Integrantes

- Matheus Vendramini
- Abner Wesley
- Fernando Witsel
- Cristhian Ivo
- Kawan Gonçalves
