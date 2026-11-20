const { DataTypes } = require('sequelize');
const database = require('../config/database');

const Barbeiro = database.define('Barbeiro', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(100), allowNull: false },
  especialidade: { type: DataTypes.STRING(100), allowNull: false },
}, {
  tableName: 'barbeiros',
  timestamps: false,
});

module.exports = Barbeiro;
