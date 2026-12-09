// plus-tarjeta-gratis.mjs — textos de la tarjeta Free en los 4 idiomas
import fs from 'node:fs';

const P = 'lib/i18n/plus.ts';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
const before = fs.readFileSync(P, 'utf8');

const TEXTOS = {
  es: {
    c3d: '¡Exportá en 720p todas las veces que quieras! Podés exportar tu versión final en Full HD 1 vez al día.',
    c4d: 'Chroma key, subtítulos automáticos, transiciones y animaciones. ¡Comment Studio y Media Studio completos!',
  },
  en: {
    c3d: 'Export in 720p as many times as you want! You can export your final version in Full HD once a day.',
    c4d: 'Chroma key, automatic subtitles, transitions and animations. Comment Studio and Media Studio, complete!',
  },
  pt: {
    c3d: 'Exporte em 720p quantas vezes quiser! Você pode exportar sua versão final em Full HD 1 vez por dia.',
    c4d: 'Chroma key, legendas automáticas, transições e animações. Comment Studio e Media Studio completos!',
  },
  ja: {
    c3d: '720p なら何度でも書き出せます。最終版の Full HD 書き出しは 1 日 1 回。',
    c4d: 'クロマキー、自動字幕、トランジション、アニメーション。Comment Studio と Media Studio は全機能利用可能。',
  },
};

const MARCAS = [
  ['ja', /ダウンロード|水印/],
  ['es', /Descargá y exportá/],
  ['pt', /Baixe e exporte/],
  ['en', /Download and export/],
];

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(before, '{', '}'), p0 = bal(before, '(', ')'), k0 = bal(before, '[', ']');

let lang = null, cambios = 0;
const detalle = [];
const out = before.split(/\r?\n/).map((linea) => {
  for (const [lg, re] of MARCAS) if (re.test(linea)) { lang = lg; break; }
  if (!lang) return linea;
  let l = linea;
  for (const k of ['c3d', 'c4d']) {
    const re = new RegExp("('free\\." + k + "':\\s*)'((?:[^'\\\\]|\\\\.)*)'");
    if (!re.test(l)) continue;
    const nuevo = TEXTOS[lang][k];
    l = l.replace(re, (_m, prefijo) => prefijo + "'" + nuevo + "'");
    cambios++;
    detalle.push(lang + ' · free.' + k);
  }
  return l;
}).join(before.includes('\r\n') ? '\r\n' : '\n');

const problemas = [];
if (bal(out, '{', '}') !== b0) problemas.push('llaves desbalanceadas');
if (bal(out, '(', ')') !== p0) problemas.push('paréntesis desbalanceados');
if (bal(out, '[', ']') !== k0) problemas.push('corchetes desbalanceados');
if (cambios === 0) problemas.push('no se encontró ninguna clave free.c3d / free.c4d');
for (const marca of ['Comment Studio', 'Media Studio']) {
  const n = (out.match(new RegExp(marca, 'g')) || []).length;
  if (n < 4) problemas.push(marca + ' aparece ' + n + ' vez/veces (se esperaban 4)');
}

if (problemas.length) {
  console.error('❌ NO se escribió nada:');
  problemas.forEach((p) => console.error('   · ' + p));
  console.log('\nLíneas con free.c1d para diagnóstico:');
  before.split(/\r?\n/).forEach((l, i) => { if (l.includes("'free.c1d'")) console.log('  ' + (i + 1) + ' | ' + l.trim().slice(0, 200)); });
  process.exit(1);
}

fs.writeFileSync(P + '.bak-gratis', before);
fs.writeFileSync(P, out);

console.log('✅ Tarjeta Free actualizada · ' + cambios + ' textos en 4 idiomas');
detalle.forEach((d) => console.log('   · ' + d));
console.log('📦 Backup: ' + P + '.bak-gratis');

console.log('\n═══ RESULTADO ═══');
out.split(/\r?\n/).forEach((l) => {
  if (!l.includes("'free.c3d'")) return;
  for (const k of ['c3t', 'c3d', 'c4t', 'c4d']) {
    const m = l.match(new RegExp("'free\\." + k + "':\\s*'((?:[^'\\\\]|\\\\.)*)'"));
    if (m) console.log('  ' + k + ' → ' + m[1]);
  }
  console.log('');
});

console.log('▶️  npm run build');