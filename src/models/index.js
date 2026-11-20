const Barbeiro = require('./Barbeiro');
const Servico = require('./Servico');
const Agendamento = require('./Agendamento');

Barbeiro.hasMany(Agendamento, { foreignKey: 'barbeiro_id' });
Agendamento.belongsTo(Barbeiro, { foreignKey: 'barbeiro_id' });
Servico.hasMany(Agendamento, { foreignKey: 'servico_id' });
Agendamento.belongsTo(Servico, { foreignKey: 'servico_id' });

module.exports = { Barbeiro, Servico, Agendamento };
