// revertir-y-mapear-plus.mjs — deshace el daño y muestra dónde viven realmente las tarjetas
import fs from 'node:fs';

const REVERTIR = [
  'components/studio/SubtitleStudioPlus.tsx',
  'app/plus/page.tsx',
  'lib/i18n/plus.ts',
];

console.log('═══ REVERSIÓN ═══');
for (const p of REVERTIR) {
  const bak = p + '.bak-plus';
  if (!fs.existsSync(bak)) { console.log('  ⚠️ sin backup: ' + p); continue; }
  if (!fs.existsSync(p)) { console.log('  ⚠️ no existe: ' + p); continue; }
  const actual = fs.readFileSync(p, 'utf8');
  const previo = fs.readFileSync(bak, 'utf8');
  if (actual === previo) { console.log('  ℹ️ ya idéntico: ' + p); continue; }
  fs.writeFileSync(p + '.bak-mal-aplicado', actual);
  fs.writeFileSync(p, previo);
  console.log('  ✅ restaurado: ' + p);
}

const SS = 'components/studio/SubtitleStudioPlus.tsx';
if (fs.existsSync(SS)) {
  const s = fs.readFileSync(SS, 'utf8');
  const n = (s.match(/Opening\s*Studio/g) || []).length;
  console.log(n === 0
    ? '  ✅ SubtitleStudioPlus.tsx limpio: 0 menciones de Opening Studio'
    : '  ❌ SubtitleStudioPlus.tsx aún tiene ' + n + ' mención(es) — pegame este aviso');
  const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
  console.log('  balance llaves ' + bal(s, '{', '}') + ' · paréntesis ' + bal(s, '(', ')'));
}

console.log('\n═══ components/PlusPricing.tsx (COMPLETO) ═══');
if (fs.existsSync('components/PlusPricing.tsx')) console.log(fs.readFileSync('components/PlusPricing.tsx', 'utf8'));
else console.log('  (no existe)');

console.log('\n═══ lib/i18n/plus.ts · features y beta ═══');
if (fs.existsSync('lib/i18n/plus.ts')) {
  fs.readFileSync('lib/i18n/plus.ts', 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (/Subtitle|Opening|beta|feat|f\d|plus\.|free\./i.test(l)) {
      console.log(String(i + 1).padStart(4) + ' | ' + l.trim().slice(0, 190));
    }
  });
}

console.log('\n═══ CÓMO SE RENDERIZAN LAS PÁGINAS ═══');
for (const p of ['app/plus/page.tsx', 'app/[locale]/plus/page.tsx']) {
  console.log('\n--- ' + p + ' ---');
  if (!fs.existsSync(p)) { console.log('  (no existe)'); continue; }
  fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => {
    if (/PlusPricing|import|Subtitle|beta|t\(|PlusCheckout/i.test(l)) {
      console.log(String(i + 1).padStart(4) + ' | ' + l.trim().slice(0, 190));
    }
  });
}

console.log('\n▶️  npm run build   (verificá que vuelva a compilar antes de seguir)');