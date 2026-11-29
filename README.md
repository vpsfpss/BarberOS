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

Consulte a [modelagem do banco](docs/modelagem.md) para ver os campos, as chaves e as restrições.

## Autenticação e permissões

| Perfil | Permissões |
| --- | --- |
| Administrador | Acessa o dashboard, gerencia agendamentos, barbeiros e serviços e usa o painel administrativo para gerenciar contas de barbeiros. |
| Barbeiro | Acessa o dashboard, consulta e gerencia os agendamentos da barbearia e pode listar barbeiros e serviços para preencher os formulários. |

Os dois perfis podem consultar os próprios dados e alterar a própria senha. Páginas protegidas redirecionam ao login quando a sessão é inválida. Ao tentar abrir uma página exclusiva do administrador, o barbeiro retorna ao dashboard. A API verifica as mesmas permissões no servidor.

O administrador inicial é criado pelo script de instalação. O banco protege essa conta contra exclusão, desativação e alteração de cargo ou vínculo. O painel não permite redefinir sua senha. O próprio administrador pode alterá-la informando a senha atual.

## Instalação e execução

É necessário ter Git, Node.js 24 com npm e MySQL 8.0.29 ou mais recente. Os scripts usam índices funcionais, restrições `CHECK` e `CREATE TRIGGER IF NOT EXISTS`. [Manual do MySQL](https://dev.mysql.com/doc/refman/8.0/en/create-trigger.html)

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

   Se o cliente MySQL 26.10 rejeitar `SOURCE`, abra-o com `mysql --commands -u SEU_USUARIO_MYSQL -p` e execute o comando novamente. A mesma opção vale para a migração abaixo. [Opções do cliente MySQL](https://dev.mysql.com/doc/refman/26.10/en/mysql-command-options.html#option_mysql_commands)

3. Copie `.env.example` para `.env` na raiz. Preencha `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` e `DB_PASSWORD`. Use `barberos` em `DB_NAME` para a instalação acima. Use uma conta MySQL própria da aplicação, com `SELECT`, `INSERT`, `UPDATE` e `DELETE` no banco da aplicação. A porta HTTP é definida por `PORT` e o padrão é `3000`.

4. Escolha o login do administrador, com até 50 caracteres, e defina `AUTH_USERNAME`. Gere uma senha inicial e seu hash com o primeiro comando. Guarde a senha em local seguro e copie a linha `AUTH_PASSWORD_HASH=...` para o `.env`. Copie a saída do segundo comando para o valor de `SESSION_SECRET`. Mantenha o `.env` fora do Git.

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

## Preparação para o Railway

Use Railpack na raiz do projeto, com Node.js 24 (definido em `.node-version`) e uma réplica da aplicação. O build é `npm run build`, que gera `public/css/style.css` com o Tailwind. Mantenha as dependências de desenvolvimento disponíveis durante o build. O comando de início é `npm start`. O servidor escuta em `0.0.0.0` na porta fornecida pelo Railway. [Node.js no Railpack](https://railpack.com/languages/node)

Configure estas variáveis no serviço web. O exemplo usa um serviço de banco chamado `MySQL`. [MySQL no Railway](https://docs.railway.com/databases/mysql)

| Variável | Valor |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Fornecida pelo Railway |
| `APP_ORIGIN` | Origem HTTPS do domínio público, sem barra final |
| `SESSION_SECRET` | Segredo aleatório de pelo menos 32 bytes |
| `DB_HOST` | `${{MySQL.MYSQLHOST}}` |
| `DB_PORT` | `${{MySQL.MYSQLPORT}}` |
| `DB_NAME` | `barberos`, criado por `banco.sql` |
| `DB_USER` e `DB_PASSWORD` | Credenciais da conta da aplicação com SELECT, INSERT, UPDATE e DELETE em `barberos` |
| `AUTH_USERNAME` e `AUTH_PASSWORD_HASH` | Login inicial e hash bcrypt literal, usados na criação do administrador |

1. No serviço MySQL 8.0.29 ou superior, abra o cliente a partir da raiz do projeto com `railway connect MySQL --ssh` no ambiente correto. Use uma conta administrativa para executar `SOURCE banco.sql;` em uma instalação nova. O script cria e seleciona `barberos`, instala as tabelas e os gatilhos e carrega dados de exemplo. Em um banco BarberOS existente sem a tabela de usuários, selecione `barberos` com `USE barberos;` e execute apenas `SOURCE sql/001-criar-usuarios.sql;`. Crie ou conceda acesso à conta que o serviço web usará. [Conexão via SSH](https://docs.railway.com/cli/connect)
2. Após a primeira inicialização do serviço web, abra o terminal do contêiner com `railway ssh -s BarberOS` (ajuste o nome do serviço) e execute `node scripts/inicializar-admin.js` na raiz da aplicação. O script usa a conexão privada do serviço e preserva a conta inicial se ela já existir. Depois da criação, você pode remover as duas variáveis de inicialização. [Terminal do serviço](https://docs.railway.com/cli/ssh)
3. Acesse `/login` pelo domínio HTTPS configurado em `APP_ORIGIN`. A aplicação confia em um salto de proxy, usa cookies de sessão `Secure`, `HttpOnly` e `SameSite=Strict` e compara a origem das escritas com o domínio configurado. Exponha o serviço web pelo proxy HTTPS do Railway. As sessões ficam em memória e são encerradas quando o processo reinicia. [Proxy HTTPS do Railway](https://docs.railway.com/networking/public-networking/specs-and-limits)

## Testes automatizados

Depois de instalar as dependências, execute `npm test` na raiz do projeto. Os testes verificam dados inválidos, conflitos de horário e agendamentos consecutivos. As operações de persistência são simuladas, dispensando um servidor MySQL.

![Requisições da aplicação na aba Network](docs/testes-network.png)

A aba Network mostra requisições feitas com a Fetch API: GET 200 para consultas, POST 201 para criar um agendamento e DELETE 204 para excluí-lo.

## Rotas das páginas

| Rota | Acesso |
| --- | --- |
| `/` | Redireciona para `/dashboard` com sessão válida e para `/login` nos demais casos. |
| `/login` | Exibe o formulário de login ou redireciona ao dashboard quando já autenticado. |
| `/dashboard`, `/agendamentos` | Administradores e barbeiros autenticados. |
| `/barbeiros`, `/servicos`, `/admin` | Administradores autenticados. |

## API REST

As rotas abaixo usam o prefixo `/api`. Nas rotas protegidas, `401` indica sessão ausente ou inválida, e `403` indica acesso proibido. Escritas de origem recusada retornam `403`. O servidor responde com `413` quando o corpo excede os limites do parser e `415` para codificações incompatíveis. Erros internos podem retornar `500` e casos tratados de indisponibilidade podem retornar `503`.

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
- Alterar a própria senha, redefinir uma senha pelo painel ou desativar uma conta invalida as sessões da conta afetada. O limite é de cinco tentativas em 15 minutos, por IP no login e por conta na troca da própria senha.
- O servidor valida as permissões e verifica os cabeçalhos de origem disponíveis em requisições de escrita.
- As sessões, suas versões de invalidação e os contadores de tentativas ficam em memória. O reinício do servidor encerra as sessões e limpa os contadores. Esses dados não são compartilhados entre instâncias do servidor.

### Checklist de configuração

- [ ] Guarde o `.env` fora do Git e use uma conta MySQL com acesso restrito ao banco da aplicação.
- [ ] Gere um `SESSION_SECRET` próprio com pelo menos 32 bytes e use uma senha inicial exclusiva. Se uma instalação usou a antiga senha de demonstração, altere-a pelo perfil. Rodar o script de inicialização novamente preserva a senha existente.
- [ ] Mantenha o HTTP local para desenvolvimento. Em um ambiente com HTTPS, confira se o Express reconhece a conexão como segura e se o cookie tem o atributo `Secure`. A aplicação não configura confiança em proxy reverso.
- [ ] Rode `npm audit` e avalie os alertas antes de atualizar dependências.
