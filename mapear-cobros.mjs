// mapear-cobros.mjs — mapa de la capa de cobros actual para migrar a Freemius sin romper nada
import fs from 'node:fs';
import path from 'node:path';

const CANDIDATOS = [
  'lib/plan.ts', 'lib/plan.tsx', 'lib/paddle.ts', 'lib/billing.ts',
  'app/api/webhooks/paddle/route.ts',
  'app/account/page.tsx',
  'components/PlusCheckoutButton.tsx', 'components/BillingContent.tsx',
];

console.log('═══ ARCHIVOS DE COBROS PRESENTES ═══');
for (const p of CANDIDATOS) console.log((fs.existsSync(p) ? '  ✅ ' : '  —  ') + p);

console.log('\n═══ OTROS ARCHIVOS QUE TOCAN billing / paddle / plan ═══');
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx|sql)$/.test(e.name)) {
      const s = fs.readFileSync(p, 'utf8');
      if (/billing_subscriptions|billing_plan|paddle|usePlan/i.test(s) && !CANDIDATOS.includes(p.replace(/\\/g, '/'))) {
        console.log('  · ' + p.replace(/\\/g, '/'));
      }
    }
  }
})('.');

console.log('\n═══ ESQUEMA SQL: billing_subscriptions / billing_plan ═══');
(function walkSql(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkSql(p);
    else if (/\.(sql|ts|tsx)$/.test(e.name)) {
      const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/create\s+table.*billing|create\s+or\s+replace\s+function\s+billing|create\s+function\s+billing|alter\s+table.*billing/i.test(l)) {
          console.log('\n--- ' + p.replace(/\\/g, '/') + ':' + (i + 1) + ' ---');
          console.log(lines.slice(i, i + 40).join('\n'));
        }
      });
    }
  }
})('.');

console.log('\n═══ usePlan / billing_plan EN lib/plan ═══');
for (const p of ['lib/plan.ts', 'lib/plan.tsx']) {
  if (fs.existsSync(p)) { console.log('\n--- ' + p + ' ---'); console.log(fs.readFileSync(p, 'utf8')); }
}