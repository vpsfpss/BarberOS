# Modelagem do Banco de Dados

## Barbeiros

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| nome | VARCHAR(100) | NOT NULL |
| especialidade | VARCHAR(100) | NOT NULL |

## Serviços

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| nome | VARCHAR(100) | NOT NULL |
| preco | DECIMAL(8,2) | NOT NULL |
| duracao | INT | NOT NULL |

## Agendamentos

| Campo | Tipo | Restrição |
|---|---|---|
| id | INT | PRIMARY KEY, AUTO_INCREMENT |
| cliente_nome | VARCHAR(100) | NOT NULL |
| barbeiro_id | INT | FOREIGN KEY, NOT NULL |
| servico_id | INT | FOREIGN KEY, NOT NULL |
| data | DATE | NOT NULL |
| horario | TIME | NOT NULL |

## Relacionamentos

- Um barbeiro pode ter vários agendamentos (1:N).
- Um serviço pode estar em vários agendamentos (1:N).

### Chaves estrangeiras

- `barbeiro_id` referencia `barbeiros(id)`.
- `servico_id` referencia `servicos(id)`.