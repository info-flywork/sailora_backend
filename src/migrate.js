// Creates the table and shows whether .env leads to the database: npm run migrate
const {readEnv} = require('./config/env');
const {openDb} = require('./config/db');

async function migrate() {
  const env = readEnv();
  if (!env.DB_HOST) throw new Error('DB_HOST boş: .env dosyasını kontrol et.');
  const pool = await openDb(env);
  const [[{saves}]] = await pool.query('SELECT COUNT(*) AS saves FROM voyages');
  console.log(`Veritabanı hazır: ${env.DB_NAME}, ${saves} kayıt`);
  await pool.end();
}
migrate().catch(error => {
  console.error('Veritabanı hazır değil:',error.code ?? '',error.message);
  process.exit(1);
});
