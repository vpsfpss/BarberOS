const { DataTypes } = require('sequelize');
const database = require('../config/database');

const Usuario = database.define('Usuario', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING(100), allowNull: false },
  usuario: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  senha_hash: { type: DataTypes.STRING(255), allowNull: false },
  cargo: { type: DataTypes.ENUM('admin', 'barbeiro'), allowNull: false },
  barbeiro_id: { type: DataTypes.INTEGER, allowNull: true, unique: true },
  ativo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
  tableName: 'usuarios',
  timestamps: false,
  defaultScope: { attributes: { exclude: ['senha_hash'] } },
  scopes: {
    paraLogin: { attributes: ['id', 'usuario', 'senha_hash'] },
  },
});

module.exports = Usuario;
