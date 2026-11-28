const bcrypt = require('bcrypt');
const Usuario = require('./Usuario');

function nomeUsuario(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function senhaValida(senha) {
  return typeof senha === 'string' && [...senha].length >= 8 && Buffer.byteLength(senha) <= 72;
}

function camposPermitidos(body, campos) {
  return body && typeof body === 'object' && Object.keys(body).length === campos.length
    && campos.every(campo => Object.hasOwn(body, campo));
}

function credenciaisValidas(dados) {
  const usuario = nomeUsuario(dados?.usuario);
  return usuario && usuario.length <= 50 && senhaValida(dados?.senha);
}

function gerarHash(senha) {
  return bcrypt.hash(senha, 12);
}

function criarContaBarbeiro(barbeiro, usuario, senha_hash, transaction) {
  return Usuario.create({
    nome: barbeiro.nome, usuario, senha_hash, cargo: 'barbeiro', barbeiro_id: barbeiro.id, ativo: true,
  }, { transaction });
}

module.exports = { nomeUsuario, senhaValida, camposPermitidos, credenciaisValidas, gerarHash, criarContaBarbeiro };
