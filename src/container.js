const {createVoyageRepository} = require('./modules/voyage/repository');
const {createMysqlVoyageRepository} = require('./modules/voyage/mysql_repository');
const {createVoyageService} = require('./modules/voyage/service');
// A MySQL pool has query(); the local SQLite database does not.
module.exports = db => ({voyage:createVoyageService(
  db.query ? createMysqlVoyageRepository(db) : createVoyageRepository(db))});
