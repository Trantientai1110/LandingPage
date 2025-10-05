const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('Successfully connected to MySQL database:', process.env.DB_NAME);
    connection.release();
  } catch (error) {
    console.error('Failed to connect to MySQL database:', error.message);
    process.exit(1); // Exit process if connection fails
  }
}

module.exports = {pool,testConnection};
