# BarberOS

BarberOS é um sistema interno de gerenciamento de barbearias. O projeto foi desenvolvido no terceiro semestre de Análise e Desenvolvimento de Sistemas (ADS) para aplicar, em uma mesma aplicação, desenvolvimento web, modelagem de dados, integração com banco de dados e controle de acesso.

## Integrantes

- Matheus Vendramini
- Abner Wesley
- Fernando Witzel
- Christian Ivo
- Kawan Gonçalves

## Funcionalidades

- Login e logout, menu de perfil, consulta dos dados da conta e alteração da própria senha.
- Dashboard com dados do MySQL: agendamentos do dia, total de barbeiros, total de serviços e até cinco próximos agendamentos. A contagem usa o fuso de São Paulo.
- Cadastro, consulta, edição e exclusão de barbeiros, serviços e agendamentos. A validação considera a duração do serviço para impedir horários sobrepostos para o mesmo barbeiro.
- Pesquisa por cliente e filtros por data, barbeiro e serviço nos agendamentos. No painel administrativo, há pesquisa de contas e filtro por status.
- Painel administrativo para criar contas vinculadas a barbeiros, editar o nome de usuário, ativar ou desativar contas e redefinir senhas. A conta pode ser criada junto com o cadastro do barbeiro ou adicionada depois.
- Interface responsiva com temas claro e escuro. No desktop, a barra lateral pode ser recolhida e, quando expandida e com espaço suficiente, redimensionada entre 220 e 360 px. As preferências são salvas no navegador.

## Tecnologias e arquitetura

O servidor usa Node.js e Express, com Sequelize e mysql2 para acessar o MySQL. As páginas são renderizadas com EJS e usam HTML, JavaScript e Tailwind CSS. O projeto usa bcrypt para proteger senhas, express-session para gerenciar sessões, dotenv para carregar a configuração e nodemon no desenvolvimento.

No padrão MVC, os **models** representam as tabelas e seus relacionamentos, as **views** montam as páginas e os **controllers** aplicam as regras do sistema e respondem às requisições. As **routes** associam métodos e endereços aos controllers. Os **middlewares** verificam a origem das requisições de escrita, a sessão e as permissões. O JavaScript das páginas usa a Fetch API para consultar e atualizar dados pela API REST sem recarregar a página inteira.

```text
src/
  config/        Configuração do banco e das sessões
  controllers/   Regras e respostas da aplicação
  middlewares/   Autenticação, permissões e verificação de origem
  models/        Modelos e associações do Sequelize
  routes/        Rotas das páginas e da API
  styles/        Fontes do CSS
  views/         Páginas e componentes EJS
  server.js      Inicialização do Express
public/          JavaScript, imagens e CSS compilado
docs/            Documentação de modelagem
scripts/         Inicialização do administrador
sql/             Migração de banco existente
banco.sql        Criação do banco e carga de exemplo
```

## Banco de dados

| Tabela | Dados e relacionamentos |
| --- | --- |
| `barbeiros` | Nome e especialidade. Um barbeiro pode ter vários agendamentos e até uma conta de acesso. |
| `servicos` | Nome, preço e duração em minutos. Um serviço pode aparecer em vários agendamentos. |
| `agendamentos` | Nome do cliente, data e horário. As chaves estrangeiras `barbeiro_id` e `servico_id` ligam cada reserva a um barbeiro e a um serviço. |
| `usuarios` | Nome, login único, hash da senha, cargo e status. A chave estrangeira `barbeiro_id` é única e obrigatória para o cargo de barbeiro. O administrador inicial fica sem vínculo. |

Barbeiros com agendamentos ou conta vinculada e serviços com agendamentos não podem ser excluídos. A duração de um serviço também fica protegida enquanto houver agendamentos vinculados.

## Autenticação e permissões

| Perfil | Permissões |
| --- | --- |
| Administrador | Acessa o dashboard, gerencia agendamentos, barbeiros e serviços e usa o painel administrativo para gerenciar contas de barbeiros. |
| Barbeiro | Acessa o dashboard, consulta e gerencia os agendamentos da barbearia e pode listar barbeiros e serviços para preencher os formulários. |

Os dois perfis podem consultar os próprios dados e alterar a própria senha. Páginas protegidas redirecionam ao login quando a sessão é inválida. Ao tentar abrir uma página exclusiva do administrador, o barbeiro retorna ao dashboard. A API verifica as mesmas permissões no servidor.

O administrador inicial é criado pelo script de instalação. O banco protege essa conta contra exclusão, desativação e alteração de cargo ou vínculo. O painel não permite redefinir sua senha. O próprio administrador pode alterá-la informando a senha atual.

## Instalação e execução

É necessário ter Git, Node.js 24 com npm e MySQL. Use uma versão do MySQL com suporte a índices funcionais, restrições `CHECK` e `CREATE TRIGGER IF NOT EXISTS`.

1. Clone o repositório e instale as dependências com o arquivo de versões do projeto.

   ```sh
   git clone https://github.com/vpsfpss/BarberOS.git
   cd BarberOS
   npm ci
   ```

2. Inicie o MySQL. Para uma instalação nova, abra o cliente a partir da raiz do projeto com `mysql -u SEU_USUARIO_MYSQL -p`, substituindo o nome por uma conta com permissão para criar o banco, as tabelas e os gatilhos. Execute o comando abaixo no cliente. O script cria o banco `barberos` e carrega dados de exemplo. No MySQL Workbench, também é possível abrir e executar o arquivo inteiro.

   ```sql
   SOURCE banco.sql;
   ```

3. Copie `.env.example` para `.env` na raiz. Preencha `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD` com os dados da conexão. Use `barberos` em `DB_NAME` para a instalação acima. A porta HTTP é configurada por `PORT` e o padrão é `3000`.

4. Escolha o login do administrador, com até 50 caracteres, e defina `AUTH_USERNAME`. Gere uma senha inicial e seu hash com o primeiro comando. Guarde a senha em local seguro e copie somente o valor do hash para `AUTH_PASSWORD_HASH` no `.env`. Com o segundo comando, gere um valor aleatório para `SESSION_SECRET`. Substitua os valores de exemplo e mantenha o `.env` fora do Git.

   ```sh
   node -e "const senha = require('node:crypto').randomBytes(24).toString('base64url'); console.log('Senha inicial:', senha); console.log('AUTH_PASSWORD_HASH=' + require('bcrypt').hashSync(senha, 12));"
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

5. Crie o administrador, compile o CSS e inicie o servidor.

   ```sh
   node scripts/inicializar-admin.js
   npm run build:css
   npm start
   ```

6. Abra `http://localhost:3000/login` e entre com o usuário e a senha definidos na instalação. Se mudou `PORT`, use a porta escolhida. Para desenvolvimento, `npm run dev` reinicia o servidor quando o código muda e `npm run watch:css` recompila o CSS ao editar os estilos.

### Atualização de um banco existente

Se o banco já tem as tabelas `barbeiros`, `servicos` e `agendamentos`, use a migração em vez da carga de exemplo. Faça uma cópia de segurança, selecione o banco existente no MySQL e execute a migração a partir da raiz do projeto. Substitua `barberos` se o banco já tiver outro nome.

```sql
USE barberos;
SOURCE sql/001-criar-usuarios.sql;
```

A migração cria a tabela `usuarios` e os gatilhos de proteção sem apagar os registros existentes. Se já houver uma tabela `usuarios` com outro esquema, revise-a antes, pois o script não altera colunas de uma tabela existente. Configure o `.env` e execute os passos de inicialização do administrador e do servidor. Se o administrador inicial já existir, o script preserva a conta e sua senha.

## API REST

As rotas abaixo usam o prefixo `/api`. Nas rotas protegidas, `401` indica sessão ausente ou inválida, e `403` indica acesso proibido. Requisições de escrita de origem recusada também retornam `403`. Erros internos podem retornar `500` e casos tratados de indisponibilidade podem retornar `503`.

| Método | Rota | Finalidade | Principais códigos |
| --- | --- | --- | --- |
| POST | `/auth/login` | Inicia uma sessão com `usuario` e `senha` em JSON. | 200, 400, 401, 429, 503 |
| POST | `/auth/logout` | Encerra a sessão e limpa o cookie. | 204 |
| GET | `/auth/me` | Consulta os dados da própria conta. | 200 |
| PATCH | `/auth/senha` | Altera a própria senha com `senhaAtual` e `novaSenha` em JSON. | 200, 400, 409, 429 |
| GET | `/dashboard` | Consulta os indicadores e próximos agendamentos. | 200, 500 |
| GET | `/barbeiros`, `/servicos` | Lista os cadastros para os dois perfis. | 200 |
| GET | `/barbeiros/:id`, `/servicos/:id` | Consulta um cadastro pelo ID. | 200, 400, 404 |
| POST | `/barbeiros`, `/servicos` | Cria um cadastro. Para barbeiros, aceita `acesso` com `usuario` e `senha` para criar a conta na mesma transação. | 201, 400, 409 |
| PUT | `/barbeiros/:id`, `/servicos/:id` | Atualiza um cadastro. | 200, 400, 404, 409 |
| DELETE | `/barbeiros/:id`, `/servicos/:id` | Exclui um cadastro sem vínculos impeditivos. | 204, 400, 404, 409 |
| GET | `/agendamentos`, `/agendamentos/detalhados` | Lista agendamentos. A segunda rota inclui os dados do barbeiro e do serviço. | 200 |
| GET | `/agendamentos/:id` | Consulta um agendamento. | 200, 400, 404 |
| POST | `/agendamentos` | Cria um agendamento. | 201, 400, 409 |
| PUT | `/agendamentos/:id` | Atualiza um agendamento. | 200, 400, 404, 409 |
| DELETE | `/agendamentos/:id` | Exclui um agendamento. | 204, 400, 404 |
| GET | `/usuarios`, `/usuarios/:id` | Lista contas ou consulta uma conta pelo ID. | 200, 400, 404 |
| POST | `/usuarios` | Cria uma conta de barbeiro com `barbeiro_id`, `usuario` e `senha`. | 201, 400, 404, 409 |
| PUT | `/usuarios/:id` | Edita o campo `usuario` de uma conta de barbeiro. | 200, 400, 404, 409 |
| PATCH | `/usuarios/:id/status` | Atualiza o campo booleano `ativo` de uma conta de barbeiro. | 200, 400, 404 |
| PATCH | `/usuarios/:id/senha` | Redefine a `senha` de uma conta de barbeiro. | 200, 400, 404 |
| GET | `/health` | Responde se o servidor HTTP está no ar. | 200 |

As rotas de usuários e as operações de barbeiros e serviços além da listagem exigem perfil de administrador.

## Segurança

- O banco guarda hashes bcrypt. As senhas criadas pela aplicação usam custo 12, com mínimo de oito caracteres e máximo de 72 bytes. As respostas da API omitem os hashes.
- O login renova o identificador da sessão. A sessão dura oito horas e o cookie usa `HttpOnly` e `SameSite=Strict`, com `Secure` quando a conexão é reconhecida como HTTPS. O servidor verifica se a conta segue ativa e se a sessão continua válida.
- Alterar a própria senha, redefinir uma senha pelo painel ou desativar uma conta invalida as sessões da conta afetada. As tentativas de login são limitadas por IP e as de alteração da própria senha por conta.
- O servidor valida as permissões e verifica os cabeçalhos de origem disponíveis em requisições de escrita.
- As sessões, suas versões de invalidação e os contadores de tentativas ficam em memória. O reinício do servidor encerra as sessões e limpa os contadores. Esses dados não são compartilhados entre instâncias do servidor.
