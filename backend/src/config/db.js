// src/config/db.js
// Pool de conexiones a MySQL usando mysql2/promise.
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pos_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Sin esto, mysql2 devuelve las columnas DECIMAL (precio, total, subtotal)
  // como strings ("18.00") en lugar de números, lo que rompe operaciones
  // como .toFixed() en el frontend. Con esta opción llegan como Number.
  decimalNumbers: true,
});

module.exports = pool;
