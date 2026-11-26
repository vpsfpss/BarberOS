const usuario = process.env.AUTH_USERNAME?.trim();
const senhaHash = process.env.AUTH_PASSWORD_HASH;
const segredo = process.env.SESSION_SECRET?.trim();

// Formato bcrypt aceito pela biblioteca, com custo entre 4 e 31.
const formatoBcrypt = /^\$2[ab]\$(0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{21}[.Oeu][./A-Za-z0-9]{30}[.CGKOSWaeimquy26]$/;
const configurada = usuario && usuario.length <= 100
  && formatoBcrypt.test(senhaHash) && segredo && Buffer.byteLength(segredo) >= 32;

module.exports = {
  credenciais: configurada ? { usuario, senhaHash, segredo } : null,
  nomeCookie: 'barberos.sid',
  duracaoSessao: 8 * 60 * 60 * 1000,
  opcoesCookie: { httpOnly: true, sameSite: 'strict', path: '/' }
};
