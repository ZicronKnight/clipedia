// fix-diagnostico-token.mjs — clasifica credenciales por tipo, no por prefijo exacto
import fs from 'node:fs';
const P = 'diagnosticar-paddle-403.mjs';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
fs.writeFileSync(P + '.bak-token', s);
const done = [];

// Las API key de sandbox son pdl_sdbx_apikey_… y las live pdl_apikey_…
// El rasgo distintivo es "apikey" en el prefijo, no el prefijo entero.
const A = "TOKEN.startsWith('pdl_apikey_')";
if (s.includes(A)) {
  s = s.split(A).join('/apikey/i.test(TOKEN)');
  done.push('detecta API keys de sandbox y live');
}

const B = "else bad.push('el token no tiene prefijo conocido (test_ / live_). Valor actual empieza con: ' + TOKEN.slice(0, 12) + '…');";
if (s.includes(B)) {
  s = s.split(B).join("else warn.push('token con formato no reconocido (empieza con ' + TOKEN.slice(0, 12) + '…). Si Paddle lo emitió como client-side token, sirve; si no, revisá la sección Client-side tokens.');");
  done.push('prefijo desconocido pasa a warning, no a error');
}

if (!done.length) { console.log('ℹ️ Ya estaba corregido.'); process.exit(0); }
fs.writeFileSync(P, s);
console.log('✅ Aplicado:', done.join(' · '));
console.log('▶️  node diagnosticar-paddle-403.mjs');