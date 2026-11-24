# BarberTime

## Sobre o projeto

O BarberTime é um projeto acadêmico do terceiro semestre de Análise e Desenvolvimento de Sistemas. O sistema, chamado BarberOS na interface, ajuda no gerenciamento interno de uma barbearia.

## Integrantes

- Matheus Vendramini
- Abner Wesley
- Fernando Witsel
- Christian Ivo
- Kawan Gonçalves

## Funcionalidades

A interface permite cadastrar, consultar, editar e excluir barbeiros e serviços. As páginas são integradas à API REST.

A API também permite gerenciar agendamentos e consultar seus dados junto aos de barbeiros e serviços. Ela valida os dados recebidos, impede conflitos de horário para o mesmo barbeiro e protege os relacionamentos entre os registros. Serviços vinculados a agendamentos não podem ter sua duração alterada.

O gerenciamento de agendamentos está disponível pela API.

## Tecnologias utilizadas

- HTML e JavaScript
- Node.js e Express
- EJS
- Tailwind CSS
- Sequelize
- MySQL

## Banco de dados

O banco `barberos` possui três tabelas: `barbeiros`, `servicos` e `agendamentos`. Um barbeiro pode ter vários agendamentos, e um serviço pode estar associado a vários agendamentos. Cada agendamento pertence a um barbeiro e a um serviço.

O arquivo `banco.sql` cria o banco e as tabelas, insere dados iniciais e apresenta uma consulta com JOIN.

## Como executar

É necessário ter Git, Node.js 20 ou superior, npm e MySQL instalados.

1. Clone o repositório e acesse a pasta:

   ```sh
   git clone https://github.com/vpsfpss/BarberTime.git
   cd BarberTime
   ```

2. Instale as dependências:

   ```sh
   npm install
   ```

3. Inicie o MySQL e execute o arquivo `banco.sql` usando o MySQL Workbench ou o cliente de linha de comando. O usuário do MySQL precisa ter permissão para criar o banco e as tabelas. O script também insere dados de exemplo; use uma instalação nova para evitar alterar dados existentes.

4. Crie um arquivo `.env` na raiz a partir do `.env.example`. Configure `PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD` conforme seu ambiente. O nome padrão do banco é `barberos`.

5. Compile o CSS e inicie o servidor:

   ```sh
   npm run build:css
   npm start
   ```

Acesse `http://localhost:3000/barbeiros` ou `http://localhost:3000/servicos`, ajustando a porta caso tenha alterado `PORT`. O servidor verifica a conexão com o MySQL antes de iniciar.

Durante o desenvolvimento, `npm run dev` inicia o servidor com nodemon e `npm run watch:css` acompanha alterações no CSS.

## API REST

### Barbeiros

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/barbeiros` | Lista os barbeiros. |
| GET | `/api/barbeiros/:id` | Consulta um barbeiro. |
| POST | `/api/barbeiros` | Cadastra um barbeiro. |
| PUT | `/api/barbeiros/:id` | Atualiza um barbeiro. |
| DELETE | `/api/barbeiros/:id` | Exclui um barbeiro. |

### Serviços

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/servicos` | Lista os serviços. |
| GET | `/api/servicos/:id` | Consulta um serviço. |
| POST | `/api/servicos` | Cadastra um serviço. |
| PUT | `/api/servicos/:id` | Atualiza um serviço. |
| DELETE | `/api/servicos/:id` | Exclui um serviço. |

### Agendamentos

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/agendamentos` | Lista os agendamentos. |
| GET | `/api/agendamentos/detalhados` | Lista agendamentos com dados dos barbeiros e serviços usando JOIN. |
| GET | `/api/agendamentos/:id` | Consulta um agendamento. |
| POST | `/api/agendamentos` | Cadastra um agendamento. |
| PUT | `/api/agendamentos/:id` | Atualiza um agendamento. |
| DELETE | `/api/agendamentos/:id` | Exclui um agendamento. |

A rota `GET /api/health` informa o estado da aplicação.

## Estrutura do projeto

```text
src/
  config/       Configuração da conexão com o banco
  controllers/  Tratamento das requisições e regras da aplicação
  models/       Modelos e relacionamentos do Sequelize
  routes/       Rotas das páginas e da API
  styles/       Arquivo de entrada do Tailwind CSS
  views/        Páginas EJS
  server.js     Inicialização do servidor
public/         Arquivos públicos, incluindo JavaScript e CSS
banco.sql       Criação do banco e dados iniciais
```

Na organização MVC, os models representam os dados, as views apresentam as páginas e os controllers tratam as requisições e regras do sistema.
