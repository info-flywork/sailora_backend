const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {loadConfig} = require('../src/config/env');
test('settings have defaults and an empty value counts as missing',()=>{
  const env = loadConfig({PORT:'',DB_FILE:''});
  assert.equal(env.PORT,3100);
  assert.equal(env.HOST,'127.0.0.1');
  assert.equal(env.DB_FILE,path.resolve(__dirname,'../sailor.sqlite'));
  assert.equal(loadConfig({DB_FILE:':memory:'}).DB_FILE,':memory:');
  assert.equal(loadConfig({PORT:'8080',EXTRA:'panel'}).PORT,8080);
});
test('a wrong setting stops the server with its name',()=>{
  assert.throws(()=>loadConfig({PORT:'abc'}),/PORT/);
  assert.throws(()=>loadConfig({NODE_ENV:'canli'}),/NODE_ENV/);
});
test('MySQL needs a name, a user and a password',()=>{
  const full = {DB_HOST:'db',DB_NAME:'a',DB_USER:'b',DB_PASSWORD:'c'};
  assert.equal(loadConfig(full).DB_PORT,3306);
  assert.throws(()=>loadConfig({...full,DB_PASSWORD:''}),/DB_PASSWORD/);
});
