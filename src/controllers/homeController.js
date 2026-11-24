exports.index = (req, res) => {
  res.redirect('/barbeiros');
};

exports.barbeiros = (req, res) => {
  res.render('index', { title: 'Barbeiros | BarberOS' });
};

exports.servicos = (req, res) => {
  res.render('servicos', { title: 'Serviços | BarberOS' });
};

exports.health = (req, res) => {
  res.json({ status: 'ok' });
};
