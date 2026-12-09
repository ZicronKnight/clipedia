// freemius-boton-centrado.mjs — el botón vuelve a ser hijo flex directo de la tarjeta
import fs from 'node:fs';

const P = 'components/FreemiusPlusButton.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
const before = fs.readFileSync(P, 'utf8');

if (!/<span\s+className="block"\s*>/.test(before)) {
  console.log('ℹ️  No hay wrapper <span className="block">. Estado actual del return:');
  const i = before.lastIndexOf('return (');
  console.log(before.slice(i, i + 900));
  process.exit(0);
}

let s = before;
const hechos = [], fallas = [];

/* 1 · fuera el wrapper: fragment en su lugar */
s = s.replace(/<span\s+className="block"\s*>/, '<>');
const RE_CIERRE = /<\/span>(\s*\);)/;
if (RE_CIERRE.test(s)) s = s.replace(RE_CIERRE, '</>$1');
else fallas.push('no ubico el </span> de cierre del wrapper');
hechos.push('wrapper reemplazado por fragment');

/* 2 · los avisos ocupan su propia fila (también en la barra CTA final) */
const AVISOS = [
  ['className="mt-1.5 block text-center text-[10px] font-bold text-amber-300"',
   'className="mt-1.5 block w-full text-center text-[10px] font-bold text-amber-300"'],
  ['className="mt-1.5 block text-center text-[11px] text-rose-300"',
   'className="mt-1.5 block w-full text-center text-[11px] text-rose-300"'],
];
for (const [a, b] of AVISOS) {
  if (s.includes(b)) continue;
  if (s.includes(a)) { s = s.replace(a, b); hechos.push('aviso a ancho completo'); }
}

/* 3 · verificación */
const probs = [...fallas];
if (/<span\s+className="block"\s*>/.test(s)) probs.push('el wrapper sigue ahí');
if (!s.includes('<>') || !s.includes('</>')) probs.push('fragment incompleto');
const abre = (s.match(/<span[\s>]/g) || []).length;
const cierra = (s.match(/<\/span>/g) || []).length;
if (abre !== cierra) probs.push('span desbalanceados: ' + abre + ' vs ' + cierra);

if (probs.length) {
  console.error('❌ NO se escribió nada:');
  probs.forEach((p) => console.error('   · ' + p));
  const i = before.lastIndexOf('return (');
  console.log('\nEstado actual del return:\n' + before.slice(i, i + 900));
  process.exit(1);
}

fs.writeFileSync(P + '.bak-centrado', before);
fs.writeFileSync(P, s);
console.log('✅ Aplicado:');
hechos.forEach((h) => console.log('   · ' + h));
console.log('📦 Backup:', P + '.bak-centrado');

const i = s.lastIndexOf('return (');
console.log('\n═══ RETURN RESULTANTE ═══\n' + s.slice(i, i + 700));
console.log('\n▶️  npm run build');