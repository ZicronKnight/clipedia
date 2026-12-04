// fix-badge-definitivo.mjs — badge con beneficio + divulgación IA en el subtítulo, ancla estructural
import fs from 'node:fs';

const D = 'lib/i18n/dictionaries.ts';
const R = 'lib/i18n/routes.ts';

/* 0 · Chequeo PRECISO de pegotes: fragmento completo, no frase suelta */
const MALOS = [
  'curado por Clipedia; licencia royalty-free',
  'curated by Clipedia; royalty-free license',
  'curada pelo Clipedia; licença royalty-free',
  'Clipediaがキュレーション。商業利用可能',
];
let pegotes = 0;
for (const f of [D, R, 'lib/i18n/plus.ts', 'lib/i18n/converter.ts', 'lib/i18n/privacy-dict.ts', 'lib/i18n/terms-dict.ts']) {
  if (fs.existsSync(f) && MALOS.some((m) => fs.readFileSync(f, 'utf8').includes(m))) { pegotes++; console.log('❌ pegote real en ' + f); }
}
if (pegotes) { console.error('Abortado: revertí primero.'); process.exit(1); }
console.log('✅ sin pegotes del script anterior (el ⚠️ de terms era texto legítimo de la cláusula 7)');

const BADGE = {
  es: '✨ Videos royalty-free · 1080p/4K',
  en: '✨ Royalty-free stock video · 1080p/4K',
  pt: '✨ Vídeos royalty-free · 1080p/4K',
  ja: '✨ ロイヤリティフリー動画 · 1080p/4K',
};
const NOTE = {
  es: ' Metraje producido con herramientas de IA generativa y curado por Clipedia; licencia royalty-free para uso comercial.',
  en: ' Footage produced with generative AI tools and curated by Clipedia; royalty-free license for commercial use.',
  pt: ' Metragem produzida com ferramentas de IA generativa e curada pelo Clipedia; licença royalty-free para uso comercial.',
  ja: ' 映像は生成AIツールで制作され、Clipediaがキュレーション。商業利用可能なロイヤリティフリーライセンス。',
};
const langDe = (v) => /[ァ-ヾ]/.test(v) ? 'ja' : /Metragem/.test(v) ? 'pt' : /Metraje/.test(v) ? 'es' : 'en';

/* 1 · dictionaries.ts: badge + subtítulo (badge línea i, subtitle línea i+2) */
let lineas = fs.readFileSync(D, 'utf8').split(/\r?\n/);
const crlf = fs.readFileSync(D, 'utf8').includes('\r\n');
let badges = 0, notes = 0;
for (let i = 0; i < lineas.length; i++) {
  const m = /^\s*badge:\s*'([^']*)'/.exec(lineas[i]);
  if (!m) continue;
  const v = m[1];
  if (!/Royalty-free|ロイヤリティフリー/i.test(v) || !/\bIA\b|AI/.test(v)) continue;
  const lang = langDe(v);
  lineas[i] = lineas[i].replace(/'[^']*'/, "'" + BADGE[lang] + "'");
  badges++;
  const j = i + 2;
  if (j < lineas.length && /^\s*subtitle:\s*'/.test(lineas[j]) && !/generativ|generativa|生成AI/.test(lineas[j])) {
    lineas[j] = lineas[j].replace(/'([^']*)'(\s*,?)\s*$/, (mm, val, comma) => "'" + val + NOTE[lang] + "'" + comma);
    notes++;
  }
}
if (badges !== 4 || notes !== 4) {
  console.error('❌ Esperaba 4 badges y 4 subtítulos; encontré ' + badges + ' y ' + notes + '. NO se escribió nada.');
  process.exit(1);
}
fs.writeFileSync(D + '.bak-badge2', fs.readFileSync(D, 'utf8'));
fs.writeFileSync(D, lineas.join(crlf ? '\r\n' : '\n'));
console.log('✅ dictionaries.ts: 4 badges + 4 líneas de divulgación');

/* 2 · routes.ts: keywords SEO que delatan la clasificación rechazada */
let r = fs.readFileSync(R, 'utf8');
fs.writeFileSync(R + '.bak-badge2', r);
const KW = [['metraje IA', 'metraje royalty free'], ['AI footage', 'stock footage'], ['metragem IA', 'metragem royalty free']];
let kw = 0;
for (const [a, b] of KW) { if (r.includes("'" + a + "'")) { r = r.split("'" + a + "'").join("'" + b + "'"); kw++; } }
fs.writeFileSync(R, r);
console.log('✅ routes.ts: ' + kw + ' keywords SEO reencuadradas');

console.log('\n▶️  npm run build');
console.log('   Mirá /, /en, /pt, /ja: badge nuevo + una línea de divulgación bajo el subtítulo.');
console.log('   git add . && git commit -m "Hero: beneficio primero, divulgacion IA visible; SEO alineado" && git push');