const test = require('node:test');
const assert = require('node:assert/strict');
const {DatabaseSync} = require('node:sqlite');
test('guest backup validates input, isolates saves and ignores old revisions',async t=>{
  const db = new DatabaseSync(':memory:');
  const api = require('../src/app')(db).listen(0,'127.0.0.1');
  await require('node:events').once(api,'listening');
  t.after(()=>{api.close();db.close()});
  const call=(id,data)=>fetch('http://127.0.0.1:'+api.address().port+'/api/v1/voyage',{
    method:data?'PUT':'GET',headers:{Authorization:'Bearer '+id.repeat(64),'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  const state={revision:2,gold:1325,fish:0,heading:45,meters:840,sail:75,anchored:true};
  assert.equal((await call('')).status,401);
  assert.equal((await call('a',{...state,fish:5})).status,400);
  assert.equal((await call('a',state)).status,200);
  await call('a',{...state,revision:1,gold:0});
  assert.deepEqual((await (await call('a')).json()).data,state);
  assert.equal((await (await call('b')).json()).data,null);
});
