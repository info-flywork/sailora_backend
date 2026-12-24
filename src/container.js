const {createVoyageRepository} = require('./modules/voyage/repository');
const {createVoyageService} = require('./modules/voyage/service');
module.exports = db => ({voyage:createVoyageService(createVoyageRepository(db))});
