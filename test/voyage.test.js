const test = require('node:test');
const assert = require('node:assert/strict');
const {DatabaseSync} = require('node:sqlite');
async function start(t) {
  const db = new DatabaseSync(':memory:');
  const api = require('../src/app')(db).listen(0,'127.0.0.1');
  await require('node:events').once(api,'listening');
  t.after(()=>{api.close();db.close()});
  const call=(id,data)=>fetch('http://127.0.0.1:'+api.address().port+'/api/v1/voyage',{
    method:data?'PUT':'GET',headers:{Authorization:'Bearer '+id.repeat(64),'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  return call;
}
test('guest backup validates input, isolates saves and ignores old revisions',async t=>{
  const call = await start(t);
  const state={revision:2,gold:1325,fish:0,heading:45,meters:840,sail:75,anchored:true};
  assert.equal((await call('')).status,401);
  assert.equal((await call('a',{...state,fish:5})).status,400);
  assert.equal((await call('a',state)).status,200);
  await call('a',{...state,revision:1,gold:0});
  assert.deepEqual((await (await call('a')).json()).data,state);
  assert.equal((await (await call('b')).json()).data,null);
});
test('version 2 replaces an older flat save and keeps new progress fields',async t=>{
  const call = await start(t);
  const flat={revision:2,gold:1325,fish:3,heading:45,x:1.5,z:840,time:90,speed:0,sail:75,anchored:true};
  assert.equal((await call('a',flat)).status,200);
  const save={
    version:2,revision:3,
    voyage:{heading:45,x:1.5,z:840,time:90,speed:0,sail:75,anchored:true,target:'mercan'},
    progress:{gold:1325,bait:5,provisions:3,salvaged:['4:-1:5'],cargo:{goldenCoral:3},upgrades:{sail:1,hold:0},lighthouse:0,jobsDone:2,
      trip:4,harbour:'fener',sold:{seaBass:2},caught:{'-1:5':3},
      job:{kind:'order',to:'mercan',fish:'seaBass',reward:260,count:2,item:0,headwind:true,seen:false,story:'mercan'},stories:{mercan:2},built:['cam'],later:{any:1}}
  };
  assert.deepEqual((await (await call('a',save)).json()).data,save);
  await call('a',{...flat,revision:1});
  assert.deepEqual((await (await call('a')).json()).data,save);
  const progress=change=>({...save,revision:4,progress:{...save.progress,...change}});
  for (const bad of [
    progress({gold:-1}),
    progress({provisions:-1}),
    progress({salvaged:['invalid']}),
    progress({stories:{mercan:-1}}),
    progress({built:['kule!']}),
    progress({bait:-1}),
    progress({bait:41}),
    progress({cargo:{goldenCoral:11}}),
    progress({cargo:{goldenCoral:6,seaBass:5}}),
    progress({cargo:{goldenCoral:0}}),
    progress({upgrades:{sail:4}}),
    progress({boat:'canoe'}),
    progress({boat:'skiff',cargo:{sardine:19}}),
    progress({lighthouse:4}),
    progress({caught:{'x':1}}),
    progress({trip:-1}),
    progress({job:{kind:'order',to:'mercan',reward:-5,count:2}}),
    progress({job:{kind:'delivery',to:'mercan',reward:5,count:11}}),
    {...save,revision:4,voyage:{...save.voyage,target:'<b>'}},
    {...save,revision:4,version:3},
    {...save,revision:4,gold:1},
    {...save,revision:4,progress:undefined}
  ]) assert.equal((await call('a',bad)).status,400,JSON.stringify(bad));
  assert.deepEqual((await (await call('a')).json()).data,save);
  const big=progress({boat:'trawler',cargo:{sardine:20,seaBass:14},upgrades:{}});
  assert.equal((await call('a',big)).status,200);
  assert.deepEqual((await (await call('a')).json()).data,big);
});
test('a long game with many collected crates is still saved',async t=>{
  const call = await start(t);
  const save={
    version:2,revision:9,
    voyage:{heading:45,x:1.5,z:840,time:90,speed:0,sail:75,anchored:true,target:'mercan'},
    progress:{gold:1,cargo:{},upgrades:{},lighthouse:0,jobsDone:2,
      salvaged:Array.from({length:3000},(_,i)=>`${i}:-12:5`)}
  };
  assert.equal((await call('a',save)).status,200);
  assert.equal((await (await call('a')).json()).data.progress.salvaged.length,3000);
});
