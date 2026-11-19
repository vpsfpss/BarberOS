CREATE DATABASE IF NOT EXISTS barberos CHARACTER SET utf8mb4;
USE barberos;

CREATE TABLE IF NOT EXISTS barbeiros (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    especialidade VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS servicos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    preco DECIMAL(8,2) NOT NULL,
    duracao INT NOT NULL COMMENT 'Duração em minutos'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS agendamentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cliente_nome VARCHAR(100) NOT NULL,
    barbeiro_id INT NOT NULL,
    servico_id INT NOT NULL,
    data DATE NOT NULL,
    horario TIME NOT NULL,
    FOREIGN KEY (barbeiro_id) REFERENCES barbeiros(id),
    FOREIGN KEY (servico_id) REFERENCES servicos(id)
) ENGINE=InnoDB;

-- IDs fixos permitem repetir a carga de exemplo sem duplicar os registros.
INSERT INTO barbeiros (id, nome, especialidade) VALUES
    (1, 'Rafael Lima', 'Degradê'),
    (2, 'Marcos Alves', 'Barba')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO servicos (id, nome, preco, duracao) VALUES
    (1, 'Corte masculino', 40.00, 30),
    (2, 'Barba', 25.00, 20)
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO agendamentos (id, cliente_nome, barbeiro_id, servico_id, data, horario) VALUES
    (1, 'Lucas Ferreira', 1, 1, '2026-12-01', '09:00:00'),
    (2, 'Pedro Santos', 2, 2, '2026-12-01', '09:30:00'),
    (3, 'Bruno Costa', 1, 1, '2026-12-01', '10:00:00')
ON DUPLICATE KEY UPDATE id = id;

SELECT
    a.cliente_nome,
    b.nome AS barbeiro_nome,
    s.nome AS servico_nome,
    a.data,
    a.horario
FROM agendamentos AS a
INNER JOIN barbeiros AS b ON b.id = a.barbeiro_id
INNER JOIN servicos AS s ON s.id = a.servico_id
ORDER BY a.data, a.horario, a.id;
