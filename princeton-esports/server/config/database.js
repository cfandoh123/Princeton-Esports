const { Pool } = require('pg');

const isProduction = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

console.log('Connecting to database in', isProduction ? 'PRODUCTION' : 'DEVELOPMENT', 'mode');

let poolConfig;

if (isProduction && connectionString) {
  poolConfig = {
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 60000,
    idleTimeoutMillis: 5000,
    max: 20,
    min: 2,
    statement_timeout: 30000,
    timezone: 'America/New_York'
  };
} else {
  poolConfig = {
    user: process.env.DB_USER || process.env.USER,
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'princeton_esports',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 5432,
    connectionTimeoutMillis: 60000,
    idleTimeoutMillis: 5000,
    max: 20,
    min: 2,
    statement_timeout: 30000,
    timezone: 'America/New_York'
  };
}

const pool = new Pool(poolConfig);

pool.on('connect', async (client) => {
  try {
    await client.query('SET timezone = "America/New_York"');
  } catch (err) {
    console.error('Error setting timezone:', err);
  }
});

pool.on('error', (err) => {
  console.error('Database connection error:', err);
});

const query = async (text, params) => {
  const client = await pool.connect();
  try {
    const start = Date.now();
    const res = await client.query(text, params);
    const duration = Date.now() - start;
    if (duration > 100) {
      console.log('Slow query:', { text: text.substring(0, 80), duration, rows: res.rowCount });
    }
    return res;
  } finally {
    client.release();
  }
};

const getClient = async () => {
  return pool.connect();
};

module.exports = { query, getClient, pool };
