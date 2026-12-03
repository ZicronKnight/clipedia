// inspeccionar-plan.mjs — SOLO LECTURA: muestra cómo se deriva el plan hoy
import fs from 'node:fs';
const P = ['lib/plan.ts', 'lib/plan.tsx'].find((f) => fs.existsSync(f));
if (!P) { console.error('❌ No encuentro lib/plan.ts'); process.exit(1); }
const s = fs.readFileSync(P, 'utf8');
const lineas = s.split(/\r?\n/);

console.log('═══ ' + P + ' · ' + lineas.length + ' líneas ═══\n');

console.log('─── EXPORTS ───');
lineas.forEach((l, n) => { if (/^\s*export\s/.test(l)) console.log((n + 1) + ' | ' + l.trim()); });

console.log('\n─── DE DÓNDE SALE EL PLAN ───');
const CLAVE = /\bplan\b|isPlus|BETA_PLUS|profiles?|subscription|\.from\(|\.rpc\(|billing_|usePlan|createClient|useState|useEffect/;
lineas.forEach((l, n) => { if (CLAVE.test(l)) console.log((n + 1) + ' | ' + l.trim().slice(0, 160)); });

console.log('\n─── IMPORTS ───');
lineas.forEach((l, n) => { if (/^\s*import\s/.test(l)) console.log((n + 1) + ' | ' + l.trim()); });