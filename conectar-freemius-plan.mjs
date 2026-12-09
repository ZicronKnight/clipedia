// conectar-freemius-plan.mjs — Freemius como tercera fuente del plan, sin tocar Paddle
import fs from 'node:fs';

const P = 'lib/plan.ts';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

if (s.includes("rpc('freemius_plan')")) { console.log('ℹ️ Ya estaba conectado.'); process.exit(0); }

const ANCLA = `      if (plan !== 'plus') {
        const { data: bp } = await supabase.rpc('billing_plan');
        if (bp === 'plus') plan = 'plus';
      }`;

if (s.split(ANCLA).length - 1 !== 1) {
  console.error('❌ No ubico el bloque de billing_plan() exactamente una vez. NO se tocó nada.');
  process.exit(1);
}

const NUEVO = ANCLA + `

      // Freemius · tercera fuente. Independiente de Paddle: si cualquiera
      // de las dos dice Plus, la cuenta es Plus. Ninguna pisa a la otra.
      if (plan !== 'plus') {
        const { data: fp } = await supabase.rpc('freemius_plan');
        if (fp === 'plus') plan = 'plus';
      }`;

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
const out = s.replace(ANCLA, NUEVO);

if (bal(out, '{', '}') !== b0 || bal(out, '(', ')') !== p0) {
  console.error('❌ Balance alterado. NO se escribió nada.');
  process.exit(1);
}

fs.writeFileSync(P + '.bak-freemius', s);
fs.writeFileSync(P, out);
console.log('✅ lib/plan.ts: Freemius agregado como tercera fuente del plan');
console.log('   Paddle y subscriptions quedan intactos.');
console.log('📦 Backup:', P + '.bak-freemius');
console.log('\n▶️  npm run build');