const express = require('express');
const register = require('./core/route');
const container = require('./container');
module.exports = function createApp(db) {
  const app = express();
  app.use(express.json({limit:'4kb'}));
  app.get('/health',(_,res)=>res.json({ok:true}));
  register(app,require('./modules/voyage/routes'),container(db));
  return app;
};
