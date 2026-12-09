// quitar-marcador-jsx.mjs — el marcador /* */ se renderizaba como texto en JSX
import fs from 'node:fs';

const P = 'components/studio/Studio.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

const MARCA = '/* herramientas-limpias */';
const n = s.split(MARCA).length - 1;
if (!n) { console.log('ℹ️ El marcador ya no estaba.'); }
else {
  const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
  const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
  fs.writeFileSync(P + '.bak-marcador', s);
  s = s.split(MARCA).join('');
  if (bal(s, '{', '}') !== b0 || bal(s, '(', ')') !== p0) {
    console.error('❌ Balance alterado. NO se escribió nada.');
    process.exit(1);
  }
  fs.writeFileSync(P, s);
  console.log('✅ Marcador eliminado (' + n + ' ocurrencia' + (n > 1 ? 's' : '') + ')');
  console.log('📦 Backup:', P + '.bak-marcador');
}

/* Barrido: ¿quedó algún otro comentario suelto en posición de texto JSX? */
const sospechosos = [];
s.split(/\r?\n/).forEach((l, i) => {
  if (/>\s*\/\*/.test(l) || /\*\/\s*</.test(l) || />\s*\/\/\s/.test(l)) {
    sospechosos.push((i + 1) + ' | ' + l.trim().slice(0, 120));
  }
});
console.log('\n═══ OTROS COMENTARIOS SUELTOS EN JSX ═══');
if (!sospechosos.length) console.log('  ✅ Ninguno');
else sospechosos.forEach((x) => console.log('  ⚠️ ' + x));

console.log('\n▶️  npm run build');
console.log('   git add components/studio/Studio.tsx && git commit -m "Fuera marcador JSX renderizado como texto" && git push');