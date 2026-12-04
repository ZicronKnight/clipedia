// quitar-nombre-legal.mjs — reemplaza "Pablo Homrich" por "Clipedia" en términos y legal
import fs from 'node:fs';

const done = [], fails = [];
const edit = (P, fn) => {
  if (!fs.existsSync(P)) { fails.push('no existe ' + P); return; }
  const before = fs.readFileSync(P, 'utf8');
  if (!before.includes('Pablo Homrich')) { done.push(P + ' (ya sin nombre)'); return; }
  const after = fn(before);
  fs.writeFileSync(P + '.bak-nombre', before);
  fs.writeFileSync(P, after);
  done.push(P);
};

/* 1 · lib/legal.ts: la clave que imprime /refunds */
edit('lib/legal.ts', (s) => {
  return s.replace(
    /operator:\s*'Pablo Homrich',/,
    "operator: 'Clipedia',"
  );
});

/* 2 · app/terms/page.tsx: cláusula 1 */
edit('app/terms/page.tsx', (s) => {
  let out = s;
  // Cláusula 1: "Pablo Homrich, titular de Clipedia, con domicilio en Uruguay"
  out = out.replace(
    /Pablo Homrich, titular de Clipedia, con domicilio en Uruguay/g,
    'Clipedia, con domicilio en Uruguay'
  );
  // Cláusula 15: "Clipedia es operado por Pablo Homrich, Uruguay"
  out = out.replace(
    /Clipedia es operado por Pablo Homrich, Uruguay\.?/g,
    'Clipedia se opera desde Uruguay.'
  );
  return out;
});

/* 3 · Verificación: que no quede ni una mención */
let left = 0;
for (const P of ['lib/legal.ts', 'app/terms/page.tsx', 'components/RefundsContent.tsx']) {
  if (fs.existsSync(P) && fs.readFileSync(P, 'utf8').includes('Pablo Homrich')) left++;
}

console.log('═══ RESULTADO ═══');
done.forEach((d) => console.log('  ✅ ' + d));
if (fails.length) { console.log('\n═══ REVISAR ═══'); fails.forEach((f) => console.log('  ❌ ' + f)); }
console.log(left === 0
  ? '\n✅ Cero menciones restantes de Pablo Homrich en los archivos legales'
  : '\n⚠️  Quedan ' + left + ' archivo(s) con el nombre — revisalos a mano');
console.log('\n▶️  npm run build');