require('dotenv').config();

const { Sequelize } = require('sequelize');

// O servidor testa a conexão ao iniciar. As tabelas são criadas pelos scripts SQL.
const database = new Sequelize(
  process.env.DB_NAME || 'barberos',
  process.env.DB_USER || '',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    logging: false,
  }
);

module.exports = database;
