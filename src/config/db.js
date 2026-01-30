const mariadb = require('mariadb');
require('dotenv').config();

// Database configuration
const baseConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT) || 3306, // Default MySQL port
  allowPublicKeyRetrieval: true,
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000,
};

// Create a pool for managing database connections
const pool = mariadb.createPool({
  ...baseConfig,
  database: 'auth_test_raw', // Using a specific database
  connectionLimit: 10,
});

module.exports = { pool };