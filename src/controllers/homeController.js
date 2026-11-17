exports.index = (req, res) => {
  res.render('index', { title: 'BarberTime' });
};

exports.health = (req, res) => {
  res.json({ status: 'ok' });
};
