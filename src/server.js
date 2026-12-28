const {readEnv} = require('./config/env');
const {openDb} = require('./config/db');

async function start() {
  const env = readEnv();
  const app = require('./app')(await openDb(env));
  const server = app.listen(env.PORT,env.HOST,()=>{
    console.log('Sailor API hazır',server.address().port);
  });
}
start().catch(error=>{
  console.error(error.message);
  process.exit(1);
});
