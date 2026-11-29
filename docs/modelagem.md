# Modelagem do Banco de Dados

O BarberOS usa quatro tabelas InnoDB no MySQL. O esquema completo está em [banco.sql](../banco.sql). Para um banco que já contém barbeiros, serviços e agendamentos, a [migração de usuários](../sql/001-criar-usuarios.sql) adiciona a tabela de contas e seus gatilhos.

## `barbeiros`

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| nome | VARCHAR(100) | NOT NULL |
| especialidade | VARCHAR(100) | NOT NULL |

## `servicos`

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| nome | VARCHAR(100) | NOT NULL |
| preco | DECIMAL(8,2) | NOT NULL |
| duracao | INT | NOT NULL, em minutos |

## `agendamentos`

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| cliente_nome | VARCHAR(100) | NOT NULL |
| barbeiro_id | INT | NOT NULL, chave estrangeira para `barbeiros.id` |
| servico_id | INT | NOT NULL, chave estrangeira para `servicos.id` |
| data | DATE | NOT NULL |
| horario | TIME | NOT NULL |

O cliente é identificado pelo campo `cliente_nome`. A aplicação compara o horário e a duração dos serviços para impedir sobreposições para o mesmo barbeiro. A duração de um serviço com agendamentos vinculados fica bloqueada para edição.

## `usuarios`

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| nome | VARCHAR(100) | NOT NULL |
| usuario | VARCHAR(50) | NOT NULL, UNIQUE |
| senha_hash | VARCHAR(255) | NOT NULL, hash bcrypt |
| cargo | ENUM('admin', 'barbeiro') | NOT NULL |
| barbeiro_id | INT | Aceita NULL, UNIQUE, chave estrangeira para `barbeiros.id` |
| ativo | BOOLEAN | NOT NULL, DEFAULT TRUE |

- `chk_usuarios_vinculo` exige vínculo com um barbeiro para contas com cargo `barbeiro`.
- `uq_usuarios_admin_inicial` é um índice funcional único que limita a uma conta de administrador sem vínculo. `chk_usuarios_admin_ativo` mantém essa conta ativa.
- Os gatilhos `proteger_admin_inicial_atualizacao` e `proteger_admin_inicial_exclusao` impedem mudanças de cargo e vínculo e a exclusão da conta administrativa inicial.

## Relacionamentos

- **Barbeiro e agendamento (1:N)**. Cada agendamento exige um barbeiro. Um barbeiro pode ter zero ou vários agendamentos.
- **Serviço e agendamento (1:N)**. Cada agendamento exige um serviço. Um serviço pode ter zero ou vários agendamentos.
- **Barbeiro e usuário (1:0..1)**. Um barbeiro pode ter uma conta de acesso. O vínculo é obrigatório para uma conta com cargo `barbeiro`. A conta administrativa inicial fica sem vínculo.

As chaves estrangeiras impedem a exclusão de barbeiros ou serviços que ainda são referenciados. As quatro tabelas usam IDs inteiros autoincrementais e os modelos não usam colunas automáticas de criação ou atualização.
