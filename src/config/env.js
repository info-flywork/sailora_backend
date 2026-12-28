const {existsSync} = require('node:fs');
const path = require('node:path');
const {z} = require('zod');

const root = path.resolve(__dirname,'../..');

// Every setting lives here and is checked at start. New setting: a line here and one in .env.example.
const schema = z.object({
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  HOST: z.string().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(0).max(65535).default(3100),
  // With a host the saves go to MySQL, without one to the local SQLite file.
  DB_HOST: z.string().default(''),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_NAME: z.string().default(''),
  DB_USER: z.string().default(''),
  DB_PASSWORD: z.string().default(''),
  DB_CONNECTION_LIMIT: z.coerce.number().int().positive().default(10),
  DB_FILE: z.string().min(1).default('sailor.sqlite')
}).superRefine((env,ctx) => {
  if (!env.DB_HOST) return;
  for (const key of ['DB_NAME','DB_USER','DB_PASSWORD']) {
    if (!env[key]) ctx.addIssue({code:'custom',path:[key],message:'DB_HOST doluyken gerekli'});
  }
});

// Relative database paths start at the backend folder, wherever the server is started from.
const place = file => file === ':memory:' ? file : path.resolve(root,file);

function loadConfig(source = process.env) {
  // An empty value in the file means: use the default.
  const filled = Object.fromEntries(Object.entries(source).filter(([,v]) => v !== ''));
  const parsed = schema.safeParse(filled);
  if (!parsed.success) {
    const lines = parsed.error.issues.map(i => `  - ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Ayarlar hatalı (.env):\n${lines.join('\n')}`);
  }
  return Object.freeze({...parsed.data, DB_FILE: place(parsed.data.DB_FILE)});
}

// The file never replaces what the shell or the server panel has already set.
function readEnv(file = process.env.ENV_FILE || path.join(root,'.env')) {
  if (existsSync(file)) process.loadEnvFile(file);
  return loadConfig();
}
module.exports = {loadConfig, readEnv};
