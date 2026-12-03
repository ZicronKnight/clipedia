// diagnosticar-plan-produccion.mjs — SOLO LECTURA: ¿el parche llegó a producción?
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const git = (...a) => { try { return execFileSync('git', a, { encoding: 'utf8' }).trim(); } catch { return null; } };
const ok = [], bad = [];

/* 1 · ¿El parche está en el archivo local? */
const plan = fs.existsSync('lib/plan.ts') ? fs.readFileSync('lib/plan.ts', 'utf8') : '';
if (!plan) { console.error('❌ No existe lib/plan.ts'); process.exit(1); }
const tienePatch = /rpc\(\s*['"]billing_plan['"]\s*\)/.test(plan);
(tienePatch ? ok : bad).push(tienePatch
  ? 'lib/plan.ts consulta billing_plan()'
  : 'lib/plan.ts NO consulta billing_plan() → corré node conectar-plan-paddle.mjs');

/* 2 · ¿Está commiteado? */
const sucio = git('status', '--porcelain', '--', 'lib/plan.ts');
if (sucio === null) bad.push('git no disponible en PATH');
else if (sucio) bad.push('lib/plan.ts tiene cambios SIN commitear → git add + git commit');
else ok.push('lib/plan.ts commiteado');

/* 3 · ¿Está pusheado? */
const sinPushear = git('log', 'origin/main..HEAD', '--oneline');
if (sinPushear === null) bad.push('no pude comparar con origin/main');
else if (sinPushear) bad.push('hay commits SIN pushear:\n' + sinPushear.split('\n').map((l) => '      ' + l).join('\n'));
else ok.push('nada pendiente de push · origin/main tiene tu código');

/* 4 · ¿La lectura legacy sigue intacta? */
(/from\('subscriptions'\)/.test(plan) ? ok : bad).push('lectura legacy de subscriptions intacta');
(/consume_quota/.test(plan) ? ok : bad).push('sistema de cuotas intacto');

console.log('═══ ¿EL PARCHE LLEGÓ A PRODUCCIÓN? ═══');
ok.forEach((x) => console.log('  ✅ ' + x));
if (bad.length) {
  console.log('\n═══ LO QUE FALTA ═══');
  bad.forEach((x) => console.log('  ❌ ' + x));
  console.log('\n▶️  git add . && git commit -m "usePlan lee entitlement de Paddle" && git push');
  console.log('   Vercel deploya solo desde main. Esperá el build y recargá clipedia.net.');
} else {
  console.log('\n✅ El código está en main. Si Vercel ya terminó el build y sigue en FREE,');
  console.log('   el problema es la función SQL. Probá esto en la consola del navegador:');

  // Genera el snippet con tus valores reales para pegarlo en clipedia.net
  const env = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : '';
  const val = (k) => (new RegExp('^\\s*' + k + '\\s*=\\s*(.+)$', 'm').exec(env)?.[1] || '').trim().replace(/^["']|["']$/g, '');
  const URL = val('NEXT_PUBLIC_SUPABASE_URL');
  const ANON = val('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (URL && ANON) {
    console.log('\n─── Pegá esto en la consola de clipedia.net (logueada con pablohomrich) ───\n');
    console.log(`(async () => {
  const k = Object.keys(localStorage).find(x => x.startsWith('sb-') && x.endsWith('-auth-token'));
  const s = JSON.parse(localStorage.getItem(k) || 'null');
  if (!s?.access_token) return console.log('❌ no hay sesión en localStorage');
  const r = await fetch('${URL}/rest/v1/rpc/billing_plan', {
    method: 'POST',
    headers: { apikey: '${ANON}', Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' },
    body: '{}'
  });
  console.log('HTTP', r.status, '→ billing_plan() =', await r.text());
  console.log('usuario de la sesión:', s.user?.email, s.user?.id);
})();`);
    console.log('\n─── Cómo leerlo ───');
    console.log('  "plus"  → la función anda; el problema es el build/cache de Vercel');
    console.log('  "free"  → la función no ve la fila (user_id distinto o período vencido)');
    console.log('  401/404 → falta el grant execute o la función no existe en ese proyecto');
  } else {
    console.log('   (no pude leer las env de Supabase para armarte el snippet)');
  }
}