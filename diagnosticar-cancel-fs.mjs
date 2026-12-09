// diagnosticar-cancel-fs.mjs — qué dice Freemius REALMENTE sobre tus dos licencias
import fs from 'node:fs';

const raw = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : '';
function val(name) {
  const l = raw.split(/\r?\n/).find((x) => x.trim().startsWith(name + '='));
  if (!l) return '';
  let v = l.slice(l.indexOf('=') + 1).trim();
  if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) v = v.slice(1, -1);
  return v;
}
const PID = val('FREEMIUS_PRODUCT_ID');
const KEY = val('FREEMIUS_API_KEY');
if (!PID || !KEY) { console.error('❌ Faltan FREEMIUS_PRODUCT_ID / FREEMIUS_API_KEY en .env.local'); process.exit(1); }

const H = { Authorization: `Bearer ${KEY}`, Accept: 'application/json' };
const get = async (p) => {
  const r = await fetch(`https://api.freemius.com/v1/products/${PID}${p}`, { headers: H, cache: 'no-store' });
  const t = await r.text();
  if (!r.ok) { console.log('   ⚠️ HTTP ' + r.status + ' ' + t.slice(0, 200)); return null; }
  try { return JSON.parse(t); } catch { return null; }
};

const IDS = ['2113327', '2113332'];
for (const id of IDS) {
  console.log('\n═══ LICENCIA ' + id + ' ═══');
  const lic = await get(`/licenses/${id}.json`);
  if (!lic) continue;
  console.log('  is_canceled      :', JSON.stringify(lic.is_canceled ?? lic.canceled ?? null));
  console.log('  is_block_features:', JSON.stringify(lic.is_block_features ?? null));
  console.log('  expiration       :', JSON.stringify(lic.expiration ?? null));
  console.log('  plan_id / pricing:', lic.plan_id, '/', lic.pricing_id);

  const sub = await get(`/licenses/${id}/subscription.json`);
  if (!sub) { console.log('  subscription     : (sin suscripción / lifetime)'); continue; }
  console.log('  subscription cruda (todo lo que trae):');
  for (const [k, v] of Object.entries(sub)) {
    if (typeof v === 'object' && v !== null) continue;
    console.log('    · ' + k + ' = ' + JSON.stringify(v));
  }
  const señales = [];
  if (lic.is_canceled === true || lic.is_canceled === 1) señales.push('license.is_canceled');
  if (sub.is_active === false || sub.is_active === 0) señales.push('subscription.is_active=false');
  if (sub.canceled_at) señales.push('subscription.canceled_at=' + sub.canceled_at);
  if (String(sub.status || '').match(/cancel/i)) señales.push('subscription.status=' + sub.status);
  console.log('  → SEÑAL DE CANCELACIÓN: ' + (señales.length ? señales.join(' + ') : 'NINGUNA (Freemius la ve activa)'));
}
console.log('\n▶️ Pegame esta salida y ajusto el sync al campo correcto en una pasada.');