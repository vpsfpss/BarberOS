# BarberTime

Projeto acadêmico de quatro estudantes do 3º semestre de Análise e Desenvolvimento de Sistemas. Sistema interno de uma única barbearia, acessível somente aos funcionários quando a autenticação estiver implementada.

## Funcionalidades planejadas

- Cadastrar, listar, editar e excluir barbeiros.
- Cadastrar, listar, editar e excluir serviços.
- Cadastrar e consultar agendamentos.
- Visualizar os serviços e barbeiros de cada agendamento.

## Tecnologias

- HTML, JavaScript, Fetch API e Tailwind CSS
- Node.js e Express
- EJS
- MySQL e Sequelize
- bcrypt e express-session (etapas futuras)
- mysql2 e dotenv

O projeto será desenvolvido utilizando a arquitetura MVC e uma API REST, com requisições feitas por fetch.

## Estrutura inicial

Esta etapa contém apenas o servidor Express, renderização EJS, Tailwind e configuração de conexão Sequelize/MySQL. Não há models, tabelas, CRUD, login ou dashboard funcional.

```text
src/
  config/database.js       # Configuração Sequelize, sem conectar na inicialização
  controllers/homeController.js
  models/README.md        # Reservado às próximas etapas
  routes/index.js
  styles/input.css        # Fonte do Tailwind
  views/index.ejs          # Página mínima de verificação
  server.js
public/css/styles.css     # Gerado pelo build, ignorado pelo Git
.env.example
package.json
package-lock.json
```

## Instalação e execução

Requer Node.js 20 ou superior e npm. Na raiz do projeto:

```sh
npm install
```

Copie `.env.example` para `.env`. No PowerShell:

```powershell
Copy-Item .env.example .env
```

`PORT` usa 3000 por padrão. As variáveis `DB_*` serão utilizadas nas próximas etapas; não é necessário ter MySQL configurado para iniciar o servidor. O módulo de banco não chama `authenticate()` nem `sync()`.

Compile o CSS antes de iniciar:

```sh
npm run build:css
npm start
```

Para desenvolvimento, execute `npm run dev`. Em outro terminal, `npm run watch:css` recompila o CSS durante as alterações. Encerre cada processo com `Ctrl+C`.

## Integrantes

- Matheus Vendramini
- Abner Wesley
- Fernando Witsel
- Cristhian Ivo
