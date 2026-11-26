function sessaoValida(req) {
  return Boolean(req.session?.usuario && req.session.expiraEm > Date.now());
}

function exigirAuthPagina(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (!sessaoValida(req)) return res.redirect('/login');
  next();
}

function exigirAuthApi(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (!sessaoValida(req)) return res.status(401).json({ erro: 'Autenticação necessária.' });
  next();
}

function protegerEscritas(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const site = req.get('Sec-Fetch-Site');
  const origem = req.get('Origin');
  const referer = req.get('Referer');
  const origemExterna = () => res.status(403).json({ erro: 'Origem da requisição não permitida.' });

  if (site === 'cross-site' || site === 'same-site') return origemExterna();
  if (origem !== undefined || referer !== undefined) {
    try {
      const destino = new URL(`${req.protocol}://${req.get('Host')}`).origin;
      const fonte = origem ?? new URL(referer).origin;
      if (fonte !== destino) return origemExterna();
    } catch {
      return origemExterna();
    }
  }

  next();
}

module.exports = { sessaoValida, exigirAuthPagina, exigirAuthApi, protegerEscritas };
