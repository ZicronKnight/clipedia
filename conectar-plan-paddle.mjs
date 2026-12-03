// conectar-plan-paddle.mjs — usePlan() lee el entitlement de Paddle (idempotente)
import fs from 'node:fs';
const P = 'lib/plan.ts';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

const RPC = /rpc\(\s*['"]billing_plan['"]\s*\)/g;
if ((s.match(RPC) || []).length > 0) {
  console.log('ℹ️ Ya estaba conectado. Nada que hacer.');
  process.exit(0);
}
fs.writeFileSync(P + '.bak-paddleplan', s);

const balance = (x) => (x.match(/\{/g) || []).length - (x.match(/\}/g) || []).length;
const antes = balance(s);

// Ancla estructural: la decisión de plan desde la tabla legacy (tolera CRLF y espacios).
const RE = /if\s*\(\s*sub\s*&&\s*sub\.plan\s*===\s*'plus'\s*&&\s*sub\.status\s*===\s*'active'\s*\)\s*plan\s*=\s*'plus'\s*;/;
let m = RE.exec(s);
if (!m) m = /if\s*\([^)]*sub\.status\s*===\s*'active'[^)]*\)\s*plan\s*=\s*'plus'\s*;/.exec(s);
if (!m) {
  console.error('❌ No ubico la decisión de plan legacy. NO se tocó nada.');
  console.error('   Pegame las líneas 113-125 de lib/plan.ts.');
  process.exit(1);
}

const BLOQUE = m[0] + `

      // Paddle · fuente de verdad actual. La lógica de estados (active/trialing/
      // past_due + current_period_end) vive en la función SQL billing_plan():
      // una sola verdad para el gate del editor y para el botón de checkout.
      if (plan !== 'plus') {
        const { data: bp } = await supabase.rpc('billing_plan');
        if (bp === 'plus') plan = 'plus';
      }`;

s = s.slice(0, m.index) + BLOQUE + s.slice(m.index + m[0].length);

/* Nada de lo que ya funcionaba puede haberse perdido */
const problems = [];
if (balance(s) !== antes) problems.push('llaves desbalanceadas');
if (!/export function usePlan\(\)/.test(s)) problems.push('se perdió usePlan');
if (!/export const BETA_PLUS_UNLOCK/.test(s)) problems.push('se perdió BETA_PLUS_UNLOCK');
if (!/consume_quota/.test(s)) problems.push('se perdió el sistema de cuotas');
if (!/from\('subscriptions'\)/.test(s)) problems.push('se perdió la lectura legacy');
if (!/from\('daily_usage'\)/.test(s)) problems.push('se perdió daily_usage');
if (!/from\('plan_limits'\)/.test(s)) problems.push('se perdió plan_limits');

// FIX: contar sólo las llamadas RPC, no las menciones en comentarios.
const llamadas = (s.match(/rpc\(\s*['"]billing_plan['"]\s*\)/g) || []).length;
if (llamadas !== 1) problems.push('llamadas a billing_plan: ' + llamadas + ' (esperada 1)');

if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('✅ usePlan() ahora consulta billing_plan() además del legacy');
console.log('   intactos: cuotas · daily_usage · plan_limits · subscriptions legacy');
console.log('📦 Backup:', P + '.bak-paddleplan');
console.log('\n▶️  Ahora, en orden:');
console.log('   node diagnosticar-plan-produccion.mjs');
console.log('   git add lib/plan.ts');
console.log('   git commit -m "usePlan lee entitlement de Paddle"');
console.log('   git push');