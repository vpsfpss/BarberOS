exports.index = (req, res) => {
  res.redirect('/barbeiros');
};

exports.barbeiros = (req, res) => {
  res.render('index', { title: 'Barbeiros | BarberOS' });
};

exports.health = (req, res) => {
  res.json({ status: 'ok' });
};
