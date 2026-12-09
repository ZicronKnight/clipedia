// mapear-botones-plus.mjs — dónde se usa el checkout actual
import fs from 'node:fs';
import path from 'node:path';

const OBJETIVOS = [
  'app/plus/page.tsx',
  'app/[locale]/plus/page.tsx',
  'app/account/page.tsx',
  'components/PlusCheckoutButton.tsx',
  'components/BillingContent.tsx',
];

for (const p of OBJETIVOS) {
  console.log('\n═══ ' + p + ' ═══');
  if (!fs.existsSync(p)) { console.log('  (no existe)'); continue; }
  const lineas = fs.readFileSync(p, 'utf8').split(/\r?\n/);
  lineas.forEach((l, i) => {
    if (/PlusCheckoutButton|BillingContent|paddle|Paddle|cancel|portal|billing/i.test(l)) {
      console.log(String(i + 1).padStart(5) + ' | ' + l.trim().slice(0, 150));
    }
  });
}

console.log('\n═══ PROPS de PlusCheckoutButton ═══');
const P = 'components/PlusCheckoutButton.tsx';
if (fs.existsSync(P)) {
  const s = fs.readFileSync(P, 'utf8');
  const i = s.indexOf('export');
  console.log(s.slice(Math.max(0, i - 200), i + 900));
}