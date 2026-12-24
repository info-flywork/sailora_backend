const {DatabaseSync} = require('node:sqlite');
const app = require('./app')(new DatabaseSync(process.env.DB_FILE || 'sailor.sqlite'));
const server = app.listen(Number(process.env.PORT || 3100),'127.0.0.1',()=>{
  console.log('Sailor API hazır',server.address().port);
});
