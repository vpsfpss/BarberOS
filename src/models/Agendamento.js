const { DataTypes } = require('sequelize');
const database = require('../config/database');

const Agendamento = database.define('Agendamento', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cliente_nome: { type: DataTypes.STRING(100), allowNull: false },
  barbeiro_id: { type: DataTypes.INTEGER, allowNull: false },
  servico_id: { type: DataTypes.INTEGER, allowNull: false },
  data: { type: DataTypes.DATEONLY, allowNull: false },
  horario: { type: DataTypes.TIME, allowNull: false },
}, {
  tableName: 'agendamentos',
  timestamps: false,
});

module.exports = Agendamento;
