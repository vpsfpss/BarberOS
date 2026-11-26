const database = require('../src/config/database');
const { Usuario } = require('../src/models');
const { UniqueConstraintError } = require('sequelize');

// Formato bcrypt aceito pela biblioteca, com custo entre 4 e 31.
const formatoBcrypt = /^\$2[ab]\$(0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{21}[.Oeu][./A-Za-z0-9]{30}[.CGKOSWaeimquy26]$/;
const administradorInicial = { where: { cargo: 'admin', barbeiro_id: null }, attributes: ['id'] };

async function inicializar() {
  if (await Usuario.findOne(administradorInicial)) {
    console.log('A conta administrativa inicial já existe. Nenhuma alteração foi feita.');
    return;
  }

  const usuario = process.env.AUTH_USERNAME?.trim();
  const senhaHash = process.env.AUTH_PASSWORD_HASH;
  if (!usuario || usuario.length > 50 || !formatoBcrypt.test(senhaHash)) {
    console.error('Configure AUTH_USERNAME e um AUTH_PASSWORD_HASH bcrypt válido para criar o administrador.');
    process.exitCode = 1;
    return;
  }

  try {
    await Usuario.create({
      nome: 'Administrador',
      usuario,
      senha_hash: senhaHash,
      cargo: 'admin',
    });
    console.log('Conta administrativa inicial criada.');
  } catch (erro) {
    if (!(erro instanceof UniqueConstraintError)) throw erro;
    if (await Usuario.findOne(administradorInicial)) {
      console.log('A conta administrativa inicial já existe. Nenhuma alteração foi feita.');
      return;
    }
    console.error('O nome de usuário configurado já está em uso.');
    process.exitCode = 1;
  }
}

inicializar()
  .finally(() => database.close())
  .catch(() => {
    console.error('Não foi possível inicializar o administrador. Verifique o MySQL e a migração de usuários.');
    process.exitCode = 1;
  });
