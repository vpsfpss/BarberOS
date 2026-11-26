const Barbeiro = require('./Barbeiro');
const Servico = require('./Servico');
const Agendamento = require('./Agendamento');
const Usuario = require('./Usuario');

Barbeiro.hasMany(Agendamento, { foreignKey: 'barbeiro_id' });
Agendamento.belongsTo(Barbeiro, { foreignKey: 'barbeiro_id' });
Servico.hasMany(Agendamento, { foreignKey: 'servico_id' });
Agendamento.belongsTo(Servico, { foreignKey: 'servico_id' });
Barbeiro.hasOne(Usuario, { foreignKey: 'barbeiro_id', onDelete: 'NO ACTION', onUpdate: 'NO ACTION' });
Usuario.belongsTo(Barbeiro, { foreignKey: 'barbeiro_id', onDelete: 'NO ACTION', onUpdate: 'NO ACTION' });

module.exports = { Barbeiro, Servico, Agendamento, Usuario };
