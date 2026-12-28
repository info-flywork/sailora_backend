const express = require('express');
const register = require('./core/route');
const container = require('./container');
module.exports = function createApp(db) {
  const app = express();
  // The list of collected crates grows with the game; the TEXT column ends at 64 kB.
  app.use(express.json({limit:'60kb'}));
  app.get('/health',(_,res)=>res.json({ok:true}));
  register(app,require('./modules/voyage/routes'),container(db));
  return app;
};
