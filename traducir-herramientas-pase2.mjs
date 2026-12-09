// traducir-herramientas-pase2.mjs — cierra los 22 pendientes del primer pase
import fs from 'node:fs';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;

const DICT = 'lib/i18n/tools-dict.ts';
const dictOk = fs.existsSync(DICT) && /export\s+function\s+toolsDict/.test(fs.readFileSync(DICT, 'utf8'));

function pass(path, rules) {
  if (!fs.existsSync(path)) { console.error('❌ No existe ' + path); return; }
  let s = fs.readFileSync(path, 'utf8');
  const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
  fs.writeFileSync(path + '.bak-i18n2', s);
  let hits = 0; const miss = [];
  for (const [label, re, to] of rules) {
    const before = s;
    s = s.replace(re, to);
    if (s !== before) hits++; else miss.push(label);
  }
  if (bal(s, '{', '}') !== b0 || bal(s, '(', ')') !== p0) {
    console.error('❌ ' + path + ': balance alterado. NO se escribió (backup intacto).');
    return;
  }
  fs.writeFileSync(path, s);
  console.log('✅ ' + path + ' · ' + hits + ' arreglos');
  if (miss.length) console.log('   ℹ️ ya estaban o no aplican: ' + miss.join(', '));
}

/* ══════════ mediaLibrary.tsx ══════════ */
pass('components/studio/mediaLibrary.tsx', [
  ['tabs sticker', /(['"])✨ Stickers\1/g, 'T.media.tabStickers'],
  ['tabs sfx', /(['"])🔊 Sonidos\1/g, 'T.media.tabSfx'],
  ['aria expand', /aria-label=(["'])Ampliar o reducir vista previa\1/g, 'aria-label={expandedPrev ? T.media.collapse : T.media.expand}'],
  ['label Volumen', />\s*Volumen\s*</g, '>{T.media.volume}<'],
  ['label Tono', />\s*Tono\s*</g, '>{T.media.pitch}<'],
  ['label Tamaño', />\s*Tamaño\s*</g, '>{T.media.size}<'],
  ['label Duración', />\s*Duración\s*</g, '>{T.media.duration}<'],
  ['label Fade in', />\s*Fade in\s*</g, '>{T.media.fadeIn}<'],
  ['label Fade out', />\s*Fade out\s*</g, '>{T.media.fadeOut}<'],
  ['label Bucle', />\s*Bucle\s*</g, '>{T.media.loop}<'],
  ['Tono en preview', /· Tono \{tune/g, '· {T.media.pitch} {tune'],
  ['Renderizando HD', /(['"])Renderizando HD…\1/g, 'T.media.rendering'],
  ['cat en tarjeta sticker', /\{s\.cat\} · \{s\.loop/g, '{T.media.cats[s.cat] ?? s.cat} · {s.loop'],
  ['cat en preview sfx', /\{sfx\.cat\} · \{sfxDuration/g, '{T.media.cats[sfx.cat] ?? sfx.cat} · {sfxDuration'],
]);

/* ══════════ OpeningStudio.tsx ══════════ */
pass('components/studio/OpeningStudio.tsx', [
  ['hint alfa', /(["'])Canal alfa PNG detectado automáticamente\.\1/g, 'T.opening.alphaDetected'],
  ['hint subir', /(["'])Subí un PNG transparente o SVG para aplicar glow\/sombra\.\1/g, 'T.opening.uploadHint'],
  ['modo sin efecto', /label:\s*(["'])Sin efecto\1/g, 'label: T.opening.noEffect'],
  ['modo glow', /label:\s*(["'])Glow Neón\1/g, 'label: T.opening.neonGlow'],
  ['modo sombra', /label:\s*(["'])Sombra\1/g, 'label: T.opening.shadow'],
  ['botón subir/cambiar', /\{logoName\s*\?\s*(["'])Cambiar Logo\1\s*:\s*(["'])⬆ Subir PNG \/ SVG\2\}/g, '{logoName ? T.opening.changeLogo : T.opening.uploadLogo}'],
  ['nombre corona', /\{logoName\s*\?\s*logoName\s*:\s*(["'])Emblema Corona \(Por defecto\)\1\}/g, '{logoName ? logoName : T.opening.crownDefault}'],
  ['estado línea glow', /\{logoLineGlow\s*\?\s*(["'])Visible detrás del logo\1\s*:\s*(["'])Desactivada\2\}/g, '{logoLineGlow ? T.opening.glowVisible : T.opening.glowOff}'],
]);

/* ══════════ commentStudio.tsx · limpieza ══════════ */
// El primer pase renombró la constante de ejemplo; si quedó sin usos, se retira
// para que un tsconfig estricto no falle por variable sin usar.
{
  const P = 'components/studio/commentStudio.tsx';
  if (fs.existsSync(P)) {
    let s = fs.readFileSync(P, 'utf8');
    const decl = /const DEFAULT_TEXT_ES = ['"][^'"]*['"];?\s*/;
    if (decl.test(s) && (s.match(/DEFAULT_TEXT_ES/g) || []).length === 1) {
      fs.writeFileSync(P + '.bak-i18n2', s);
      s = s.replace(decl, '');
      fs.writeFileSync(P, s);
      console.log('✅ commentStudio.tsx · constante de ejemplo sin uso retirada');
    }
  }
}

console.log('\n═══ DICCIONARIO ═══');
if (dictOk) {
  console.log('  ✅ ' + DICT + ' presente y exporta toolsDict()');
} else {
  console.log('  ❌ FALTA ' + DICT + ' — esto es el "module-not-found" del build.');
  console.log('     Creá el archivo de la Pieza 1 (lib/i18n/tools-dict.ts) antes de buildear.');
}
console.log('\n▶️  npm run build');