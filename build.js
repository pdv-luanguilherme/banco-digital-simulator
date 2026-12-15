const fs = require('fs');
const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = process.env;
if (!url || !key) throw new Error('Defina SUPABASE_URL e SUPABASE_ANON_KEY');
const jwtRole = key.split('.')[1] && JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role;
if (key.startsWith('sb_secret_') || jwtRole === 'service_role') throw new Error('Use a chave pública (anon), nunca a secreta');
fs.writeFileSync('public/config.js', `window.CONFIG=${JSON.stringify({ url, key })};\n`);
