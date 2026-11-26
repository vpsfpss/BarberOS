-- Execute no banco existente selecionado no cliente MySQL.

-- O administrador sem vínculo fica reservado à conta inicial.
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    cargo ENUM('admin', 'barbeiro') NOT NULL,
    barbeiro_id INT UNIQUE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE KEY uq_usuarios_admin_inicial ((CASE WHEN cargo = 'admin' AND barbeiro_id IS NULL THEN 1 END)),
    CONSTRAINT chk_usuarios_vinculo CHECK (cargo <> 'barbeiro' OR barbeiro_id IS NOT NULL),
    CONSTRAINT chk_usuarios_admin_ativo CHECK (cargo <> 'admin' OR barbeiro_id IS NOT NULL OR ativo = TRUE),
    CONSTRAINT fk_usuarios_barbeiro FOREIGN KEY (barbeiro_id) REFERENCES barbeiros(id)
) ENGINE=InnoDB;

DELIMITER $$

CREATE TRIGGER IF NOT EXISTS proteger_admin_inicial_atualizacao
BEFORE UPDATE ON usuarios FOR EACH ROW
BEGIN
    IF OLD.cargo = 'admin' AND OLD.barbeiro_id IS NULL
        AND (NEW.cargo <> 'admin' OR NEW.barbeiro_id IS NOT NULL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A conta administrativa inicial deve permanecer sem vínculo.';
    END IF;
END$$

CREATE TRIGGER IF NOT EXISTS proteger_admin_inicial_exclusao
BEFORE DELETE ON usuarios FOR EACH ROW
BEGIN
    IF OLD.cargo = 'admin' AND OLD.barbeiro_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'A conta administrativa inicial não pode ser excluída.';
    END IF;
END$$

DELIMITER ;
