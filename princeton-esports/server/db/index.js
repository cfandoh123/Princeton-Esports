const { pool } = require('../config/database');
const { runMigrations, logDatabaseState } = require('./migrations');

const initDB = async () => {
  try {
    console.log('Initializing database...');
    await pool.query('SET timezone = "America/New_York"');
    await runMigrations();
    console.log('Database initialization complete');
    return true;
  } catch (err) {
    console.error('Database initialization failed:', err);
    throw err;
  }
};

module.exports = { initDB, logDatabaseState };
