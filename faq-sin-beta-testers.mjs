// faq-sin-beta-testers.mjs — fuera la pregunta 7 de beta testers en los 4 idiomas y en el JSON-LD
import fs from 'node:fs';

const hechos = [], fallas = [];
const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const BETA_Q = /beta\s+testers|testadores\s+do\s+beta|ベータテスター|beta\s+tester/i;

/* ═══ 1 · PlusPricing.tsx: el FAQ vuelve a 6 preguntas ═══ */
{
  const P = 'components/PlusPricing.tsx';
  if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
  const before = fs.readFileSync(P, 'utf8');
  const A = 'const faq = [1, 2, 3, 4, 5, 6, 7].map(';
  const B = 'const faq = [1, 2, 3, 4, 5, 6].map(';
  if (before.includes(B)) hechos.push('PlusPricing: el FAQ ya tenía 6 preguntas');
  else if (!before.includes(A)) fallas.push('PlusPricing: no ubico la línea del faq');
  else {
    const s = before.replace(A, B);
    const probs = [];
    if (bal(s, '{', '}') !== bal(before, '{', '}')) probs.push('llaves');
    if (bal(s, '(', ')') !== bal(before, '(', ')')) probs.push('paréntesis');
    if (bal(s, '[', ']') !== bal(before, '[', ']')) probs.push('corchetes');
    if (probs.length) fallas.push('PlusPricing: balance alterado (' + probs.join(', ') + ')');
    else {
      fs.writeFileSync(P + '.bak-faq', before);
      fs.writeFileSync(P, s);
      hechos.push('PlusPricing: FAQ reducido a 6 preguntas');
    }
  }
}

/* ═══ 2 · lib/i18n/plus.ts: eliminar faq.q7 / faq.a7 ═══ */
{
  const P = 'lib/i18n/plus.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let n = 0;
    let s = before;
    for (const clave of ['faq.q7', 'faq.a7']) {
      const re = new RegExp("'" + clave.replace('.', '\\.') + "':\\s*'(?:(?:[^'\\\\]|\\\\.)*)'\\s*,?\\s*", 'g');
      s = s.replace(re, () => { n++; return ''; });
    }
    const idiomas = (s.match(/'faq\.q1'/g) || []).length;
    if (idiomas !== 4) fallas.push('plus.ts: quedaron ' + idiomas + ' bloques de idioma (se esperaban 4)');
    else if (n) {
      fs.writeFileSync(P + '.bak-faq', before);
      fs.writeFileSync(P, s);
      hechos.push('plus.ts: ' + n + ' entrada(s) faq.q7/a7 eliminadas');
    } else hechos.push('plus.ts: faq.q7/a7 ya no estaban');
  }
}

/* ═══ 3 · JSON-LD de las dos páginas: fuera la pregunta de beta ═══ */
for (const P of ['app/plus/page.tsx', 'app/[locale]/plus/page.tsx']) {
  if (!fs.existsSync(P)) { fallas.push('no existe ' + P); continue; }
  const before = fs.readFileSync(P, 'utf8');
  let n = 0;
  const RE_OBJ = /\{\s*q:\s*'((?:[^'\\]|\\.)*)'\s*,\s*a:\s*'((?:[^'\\]|\\.)*)'\s*\}\s*,?/g;
  const s = before.replace(RE_OBJ, (bloque, q) => {
    if (!BETA_Q.test(q)) return bloque;
    n++;
    return '';
  });
  if (!n) { hechos.push(P + ': sin pregunta de beta en el JSON-LD'); continue; }
  const probs = [];
  if (bal(s, '{', '}') !== bal(before, '{', '}')) probs.push('llaves');
  if (bal(s, '(', ')') !== bal(before, '(', ')')) probs.push('paréntesis');
  if (bal(s, '[', ']') !== bal(before, '[', ']')) probs.push('corchetes');
  if (probs.length) { fallas.push(P + ': balance alterado (' + probs.join(', ') + ')'); continue; }
  fs.writeFileSync(P + '.bak-faq', before);
  fs.writeFileSync(P, s);
  hechos.push(P + ': ' + n + ' pregunta(s) de beta retirada(s) del JSON-LD');
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }

console.log('\n═══ VERIFICACIÓN ═══');
const pp = fs.existsSync('components/PlusPricing.tsx') ? fs.readFileSync('components/PlusPricing.tsx', 'utf8') : '';
const pt = fs.existsSync('lib/i18n/plus.ts') ? fs.readFileSync('lib/i18n/plus.ts', 'utf8') : '';
console.log((pp.includes('const faq = [1, 2, 3, 4, 5, 6].map(') ? '  ✅' : '  ❌') + ' FAQ renderiza 6 preguntas');
console.log('  faq.q7 restantes: ' + (pt.match(/'faq\.q7'/g) || []).length + ' (esperado 0)');
console.log('  faq.a7 restantes: ' + (pt.match(/'faq\.a7'/g) || []).length + ' (esperado 0)');

console.log('\n═══ PREGUNTAS QUE QUEDAN (es) ═══');
pt.split(/\r?\n/).forEach((l) => {
  if (!l.includes('Descargá y exportá') && !l.includes("'faq.q1'")) return;
  for (let i = 1; i <= 6; i++) {
    const m = l.match(new RegExp("'faq\\.q" + i + "':\\s*'((?:[^'\\\\]|\\\\.)*)'"));
    if (m) console.log('  ' + i + ' · ' + m[1]);
  }
});

console.log('\n▶️  npm run build');