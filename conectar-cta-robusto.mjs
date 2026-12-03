// conectar-cta-robusto.mjs — convierte los CTA de /plus con diagnóstico previo
import fs from 'node:fs';
const P = 'components/PlusPricing.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

/* ── Diagnóstico: qué hay realmente en el archivo ── */
console.log('═══ LÍNEAS CON ctaHref ═══');
s.split(/\r?\n/).forEach((l, n) => {
  if (l.includes('ctaHref')) console.log((n + 1) + ' | ' + l.trim().slice(0, 150));
});
console.log('');

if (s.includes('<PlusCheckoutButton')) {
  console.log('ℹ️ Ya estaba convertido. Nada que hacer.');
  process.exit(0);
}

/* ── Buscar cada ctaHref y el <a que lo contiene ── */
const re = /ctaHref\(\s*['"](mensual|anual)['"]\s*\)/g;
const vistos = new Set();
const anchors = [];
let m;
while ((m = re.exec(s))) {
  const aStart = s.lastIndexOf('<a', m.index);
  if (aStart < 0 || vistos.has(aStart)) continue;
  if (s.slice(aStart, m.index).includes('>')) continue; // el <a no es el dueño
  vistos.add(aStart);
  anchors.push({ aStart, plan: m[1] });
}

if (!anchors.length) {
  console.error('❌ No pude asociar ningún ctaHref con un <a>.');
  console.error('   Pegame las líneas de arriba y lo ajusto al formato exacto.');
  process.exit(1);
}
console.log('🔎 CTA encontrados: ' + anchors.length + ' → ' + anchors.map((a) => a.plan).join(', '));

fs.writeFileSync(P + '.bak-cta', s);
const fails = [];

/* ── Convertir de atrás hacia adelante ── */
for (let k = anchors.length - 1; k >= 0; k--) {
  const { aStart, plan } = anchors[k];
  const tagEnd = s.indexOf('>', aStart);
  const close = s.indexOf('</a>', tagEnd);
  if (tagEnd < 0 || close < 0) { fails.push('CTA ' + plan + ' sin cierre'); continue; }

  let open = s.slice(aStart, tagEnd + 1);
  const sinHref = open.replace(/\s*href=\{ctaHref\(\s*['"](mensual|anual)['"]\s*\)\}/, ' plan="' + plan + '"');
  if (sinHref === open) { fails.push('no pude quitar el href del CTA ' + plan); continue; }
  open = sinHref.replace(/^<a/, '<PlusCheckoutButton');

  s = s.slice(0, aStart) + open + s.slice(tagEnd + 1, close) + '</PlusCheckoutButton>' + s.slice(close + 4);
}

/* ── Import ── */
if (!/import PlusCheckoutButton/.test(s)) {
  const imports = [...s.matchAll(/^import[^\r\n]*$/gm)];
  const last = imports[imports.length - 1];
  const at = last ? last.index + last[0].length : 0;
  s = s.slice(0, at) + "\nimport PlusCheckoutButton from '@/components/PlusCheckoutButton';" + s.slice(at);
}

/* ── Verificación antes de escribir ── */
const abre = (s.match(/<PlusCheckoutButton/g) || []).length;
const cierra = (s.match(/<\/PlusCheckoutButton>/g) || []).length;
if (abre !== cierra) fails.push('tags desbalanceados: ' + abre + '/' + cierra);
if (abre !== anchors.length) fails.push('se convirtieron ' + abre + ' de ' + anchors.length);
if (/<a\s+href=\{ctaHref/.test(s)) fails.push('quedó algún <a href={ctaHref}> sin convertir');
if (!/import PlusCheckoutButton/.test(s)) fails.push('falta el import');
if (/plan="(mensual|anual)"[^>]*href=/.test(s)) fails.push('quedó href junto a plan');

if (fails.length) {
  console.error('\n❌ NO se escribió nada:');
  fails.forEach((f) => console.error('   · ' + f));
  console.error('\nPegame las líneas del diagnóstico y lo cierro a mano.');
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('\n✅ ' + abre + ' CTA convertidos + import agregado');
console.log('📦 Backup: ' + P + '.bak-cta');
console.log('▶️  node verificar-circuito-paddle.mjs');