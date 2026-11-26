const segredo = process.env.SESSION_SECRET?.trim();

module.exports = {
  segredoSessao: segredo && Buffer.byteLength(segredo) >= 32 ? segredo : null,
  nomeCookie: 'barberos.sid',
  duracaoSessao: 8 * 60 * 60 * 1000,
  opcoesCookie: { httpOnly: true, sameSite: 'strict', path: '/' }
};
