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

A estrutura inicial do servidor Express, da renderização EJS e do Tailwind já existe, assim como a configuração de conexão Sequelize/MySQL e o arquivo `banco.sql`. Os models Sequelize representam as tabelas do MySQL. O CRUD, o login e o dashboard funcional ainda não foram implementados.

```text
src/
  config/database.js       # Configuração Sequelize, sem conectar na inicialização
  controllers/homeController.js
  models/
    Barbeiro.js
    Servico.js
    Agendamento.js
    index.js              # Relacionamentos entre os models
    README.md
  routes/index.js
  styles/input.css        # Fonte do Tailwind
  views/index.ejs          # Página mínima de verificação
  server.js
public/css/styles.css     # Gerado pelo build, ignorado pelo Git
banco.sql                 # Criação do banco e dados de exemplo
.env.example
package.json
package-lock.json
```

## Banco de dados

O projeto utiliza MySQL e o banco se chama `barberos`. O arquivo `banco.sql` contém as tabelas `barbeiros`, `servicos` e `agendamentos` e seus relacionamentos. A tabela `agendamentos` tem duas chaves estrangeiras, que referenciam `barbeiros` e `servicos`.

O script inclui 2 barbeiros, 2 serviços e 3 agendamentos fictícios. Ele também possui uma consulta com `INNER JOIN` para visualizar cliente, barbeiro, serviço, data e horário. O script pode ser executado novamente sem duplicar os registros de exemplo.

Para executar o script, abra o MySQL Workbench, conecte-se ao servidor MySQL, abra o arquivo `banco.sql` e execute seu conteúdo pelo botão de execução.

## Instalação e execução

Requer Node.js 20 ou superior e npm. Na raiz do projeto:

```sh
npm install
```

Copie `.env.example` para `.env`. No PowerShell:

```powershell
Copy-Item .env.example .env
```

`PORT` usa 3000 por padrão. As variáveis `DB_*` configuram a conexão com o banco; não é necessário ter MySQL configurado para iniciar o servidor. O módulo de banco não chama `authenticate()` nem `sync()`.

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
