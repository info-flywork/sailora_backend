const {prepare} = require('../modules/voyage/mysql_repository');

// MySQL on the server, a SQLite file while developing.
async function openDb(env) {
  if (!env.DB_HOST) {
    const {DatabaseSync} = require('node:sqlite');
    return new DatabaseSync(env.DB_FILE);
  }
  const pool = require('mysql2/promise').createPool({
    host:env.DB_HOST, port:env.DB_PORT, database:env.DB_NAME,
    user:env.DB_USER, password:env.DB_PASSWORD,
    connectionLimit:env.DB_CONNECTION_LIMIT, queueLimit:100,
    connectTimeout:8000, charset:'utf8mb4', timezone:'Z'
  });
  await prepare(pool);
  return pool;
}
module.exports = {openDb};
