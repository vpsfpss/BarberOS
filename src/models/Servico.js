const { DataTypes } = require('sequelize');
const database = require('../config/database');

const Servico = database.define('Servico', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(100), allowNull: false },
  preco: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
  duracao: { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'servicos',
  timestamps: false,
});

module.exports = Servico;
