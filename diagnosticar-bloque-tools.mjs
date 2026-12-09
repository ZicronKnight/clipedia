// diagnosticar-bloque-tools.mjs — imprime el tramo real del panel Herramientas
import fs from 'node:fs';
const P = 'components/studio/Studio.tsx';
const s = fs.readFileSync(P, 'utf8');
const lines = s.split(/\r?\n/);

const cnt = (x, ch) => (x.match(new RegExp('\\' + ch, 'g')) || []).length;
const delta = (x) => ({ llaves: cnt(x, '{') - cnt(x, '}'), parens: cnt(x, '(') - cnt(x, ')') });

const iOnClick = s.indexOf('setCommentStudioOpen(true)');
if (iOnClick < 0) { console.error('❌ No existe setCommentStudioOpen(true)'); process.exit(1); }
const start = s.lastIndexOf('<button', iOnClick);

const iPlus = s.indexOf("t('studio.tools.openingPlus')", start);
const iGrid = s.indexOf('grid grid-cols-3 gap-1.5 pt-1', start);
const iCopy = s.indexOf("t('studio.actions.copy')", start);

console.log('═══ ANCLAS ═══');
console.log('  setCommentStudioOpen(true) → índice ' + iOnClick);
console.log('  <button previo            → índice ' + start);
console.log('  openingPlus               → ' + (iPlus < 0 ? 'NO EXISTE' : 'índice ' + iPlus));
console.log('  grid copy/dup/paste       → ' + (iGrid < 0 ? 'NO EXISTE' : 'índice ' + iGrid));
console.log('  studio.actions.copy       → ' + (iCopy < 0 ? 'NO EXISTE' : 'índice ' + iCopy));

const end = iGrid > 0 ? s.lastIndexOf('<div', iGrid) : (iCopy > 0 ? s.lastIndexOf('<button', iCopy) : -1);
if (end < 0) { console.error('❌ No ubico el final del tramo.'); process.exit(1); }

const tramo = s.slice(start, end);
console.log('\n═══ BALANCE DEL TRAMO A RECORTAR ═══');
console.log('  ' + JSON.stringify(delta(tramo)) + '   (debe ser {llaves:0,parens:0})');

const l0 = s.slice(0, start).split(/\r?\n/).length;
const l1 = s.slice(0, end).split(/\r?\n/).length;
console.log('\n═══ TRAMO REAL (líneas ' + l0 + ' a ' + l1 + ') ═══');
for (let n = l0 - 1; n < Math.min(l1 + 1, lines.length); n++) {
  console.log(String(n + 1).padStart(5) + ' | ' + lines[n]);
}

console.log('\n═══ IMPORTS (primeras 22 líneas) ═══');
lines.slice(0, 22).forEach((l, n) => console.log(String(n + 1).padStart(5) + ' | ' + l));