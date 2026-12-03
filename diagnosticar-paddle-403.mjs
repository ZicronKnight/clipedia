// diagnosticar-paddle-403.mjs — SOLO LECTURA: valida credenciales y coherencia de entorno
import fs from 'node:fs';

const raw = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : null;
if (!raw) { console.error('❌ No existe .env.local'); process.exit(1); }

const env = {};
for (const line of raw.split(/\r?\n/)) {
  const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  env[m[1]] = v;
}

const TOKEN = env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
const ENVV  = env.NEXT_PUBLIC_PADDLE_ENV || '';
const PM    = env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY || '';
const PY    = env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY || '';
const SEC   = env.PADDLE_WEBHOOK_SECRET || '';

const ok = [], bad = [], warn = [];

/* ── 1 · Qué clase de credencial es el token ── */
if (!TOKEN) bad.push('NEXT_PUBLIC_PADDLE_CLIENT_TOKEN está VACÍA');
else if (/apikey/i.test(TOKEN)) bad.push('el token es una API KEY (pdl_apikey_) — Paddle.js necesita un CLIENT-SIDE TOKEN');
else if (TOKEN.startsWith('pdl_ntfset_')) bad.push('el token es el WEBHOOK SECRET (pdl_ntfset_) — credencial equivocada');
else if (TOKEN.startsWith('test_')) ok.push('client-side token de SANDBOX (test_…) ✓');
else if (TOKEN.startsWith('live_')) warn.push('client-side token de LIVE (live_…) — no sirve para sandbox');
else warn.push('token con formato no reconocido (empieza con ' + TOKEN.slice(0, 12) + '…). Si Paddle lo emitió como client-side token, sirve; si no, revisá la sección Client-side tokens.');

/* ── 2 · Entorno declarado ── */
if (!ENVV) bad.push('NEXT_PUBLIC_PADDLE_ENV está VACÍA → Paddle.js apunta a LIVE por defecto');
else if (ENVV !== 'sandbox' && ENVV !== 'live') bad.push('NEXT_PUBLIC_PADDLE_ENV="' + ENVV + '" no es "sandbox" ni "live" (minúsculas, sin espacios)');
else ok.push('NEXT_PUBLIC_PADDLE_ENV=' + ENVV + ' ✓');

/* ── 3 · Coherencia token ↔ entorno ── */
if (ENVV === 'sandbox' && TOKEN.startsWith('live_')) bad.push('INCOHERENTE: entorno sandbox con token live_');
if (ENVV === 'live' && TOKEN.startsWith('test_')) bad.push('INCOHERENTE: entorno live con token test_');
if (ENVV === 'sandbox' && TOKEN.startsWith('test_')) ok.push('token y entorno coherentes (sandbox + test_) ✓');

/* ── 4 · Precios ── */
for (const [k, v] of [['MONTHLY', PM], ['YEARLY', PY]]) {
  if (!v) bad.push('NEXT_PUBLIC_PADDLE_PRICE_' + k + ' está VACÍA');
  else if (!v.startsWith('pri_')) bad.push('PRICE_' + k + ' no empieza con pri_ → ' + v.slice(0, 14));
  else ok.push('PRICE_' + k + ' = ' + v);
}
if (PM && PY && PM === PY) bad.push('los dos price ID son IGUALES (mensual y anual deben ser distintos)');

/* ── 5 · Espacios invisibles que rompen el parseo ── */
for (const k of ['NEXT_PUBLIC_PADDLE_CLIENT_TOKEN', 'NEXT_PUBLIC_PADDLE_ENV', 'NEXT_PUBLIC_PADDLE_PRICE_MONTHLY', 'NEXT_PUBLIC_PADDLE_PRICE_YEARLY']) {
  const line = raw.split(/\r?\n/).find((l) => l.trim().startsWith(k + '='));
  if (line && /\s$/.test(line)) warn.push(k + ' tiene un espacio al final de la línea');
}

/* ── 6 · El secreto del webhook no debe ser público ── */
if (!SEC) warn.push('PADDLE_WEBHOOK_SECRET vacía (el webhook va a devolver 401)');
else if (!SEC.startsWith('pdl_ntfset_')) bad.push('PADDLE_WEBHOOK_SECRET no empieza con pdl_ntfset_');
else ok.push('webhook secret con formato correcto ✓');
if (/NEXT_PUBLIC_PADDLE_WEBHOOK_SECRET/.test(raw)) bad.push('el webhook secret está expuesto como NEXT_PUBLIC — sacalo YA');

/* ── 7 · Orden correcto en el loader ── */
{
  const lib = fs.existsSync('lib/paddle.ts') ? fs.readFileSync('lib/paddle.ts', 'utf8') : '';
  const iEnv = lib.indexOf('Environment.set');
  const iInit = lib.indexOf('Initialize(');
  if (!lib) bad.push('lib/paddle.ts no existe');
  else if (iEnv < 0) bad.push('lib/paddle.ts nunca llama Environment.set → siempre apunta a LIVE');
  else if (iInit >= 0 && iEnv > iInit) bad.push('Environment.set se llama DESPUÉS de Initialize (debe ser antes)');
  else ok.push('Environment.set antes de Initialize ✓');
}

console.log('═══ DIAGNÓSTICO PADDLE 403 ═══');
ok.forEach((x) => console.log('  ✅ ' + x));
warn.forEach((x) => console.log('  ⚠️  ' + x));
if (bad.length) {
  console.log('\n═══ CAUSA PROBABLE ═══');
  bad.forEach((x) => console.log('  ❌ ' + x));
} else {
  console.log('\n✅ Credenciales coherentes. Entonces el 403 es de DOMINIO:');
  console.log('   estás en http://localhost:3000 y ese origen no está registrado en Paddle.');
  console.log('   → Paddle → My account → Settings → Website approval → agregar clipedia.net');
  console.log('   → probá el checkout en https://clipedia.net (HTTPS y dominio registrado).');
}
console.log('\n📌 Client-side token: Developer tools → Authentication → Client-side tokens');
console.log('   (NO es la API key). En sandbox empieza con test_');