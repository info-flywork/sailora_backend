const {createHash} = require('node:crypto');
module.exports = function register(app, routes, deps) {
  for (const route of routes) {
    app[route.method]('/api/v1'+route.path,async (req,res) => {
      const key = /^Bearer ([a-f0-9]{64})$/.exec(req.get('Authorization') || '');
      if(!key) return res.sendStatus(401);
      const player = createHash('sha256').update(key[1]).digest('hex');
      const parsed = route.body?.safeParse(req.body);
      if(parsed && !parsed.success) return res.sendStatus(400);
      const data = await route.handler({player,body:parsed?.data,deps});
      res.set('Cache-Control','no-store').json({data});
    });
  }
};
