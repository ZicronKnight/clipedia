// plus-precios-fix.mjs — cartel de beta fuera + Opening Studio en las dos tarjetas Plus
import fs from 'node:fs';

const hechos = [], fallas = [];
const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;

/* ═══ 1 · PlusPricing.tsx ═══ */
{
  const P = 'components/PlusPricing.tsx';
  if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
  const before = fs.readFileSync(P, 'utf8');
  let s = before;
  const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')'), k0 = bal(s, '[', ']');

  // a · cartel completo: ancla en </p> para no cortar dentro de {t(...)}
  const RE_BANNER = /\n[ \t]*\{!CHECKOUT\.mensual && !CHECKOUT\.anual && \([\s\S]*?<\/p>\s*\)\}/;
  if (RE_BANNER.test(s)) { s = s.replace(RE_BANNER, ''); hechos.push('cartel de beta privada retirado'); }
  else if (!/plus\.beta\./.test(s)) hechos.push('cartel ya no estaba');
  else fallas.push('no ubico el bloque del cartel');

  // b · ctaHref manual por mail (muerto: los CTA usan PlusCheckoutButton)
  const RE_CTA = /\n[ \t]*const ctaHref = [\s\S]*?;\n/;
  if (RE_CTA.test(s)) { s = s.replace(RE_CTA, '\n'); hechos.push('ctaHref manual retirado'); }

  // c · const CHECKOUT, ya sin uso
  const L = "const CHECKOUT = { mensual: '', anual: '' };\n";
  if (s.includes(L)) { s = s.replace(L, ''); hechos.push('const CHECKOUT retirado'); }
  else if (/const CHECKOUT/.test(s)) fallas.push('CHECKOUT con otra forma');

  // d · comentario sin la palabra que dispara el guard
  s = s.replace('   CHECKOUT · pegá acá las URLs reales cuando conectes la pasarela.',
                '   PAGO · lo abre PlusCheckoutButton (Freemius; Paddle de respaldo).');
  s = s.replace('   Vacías = activación manual por email (beta privada), sin callejones.',
                '   El acceso lo decide el servidor vía webhook, no el navegador.');

  // e · Opening Studio justo después de Subtitle Studio
  const A = 'const plusFeatures = [1, 2, 3, 4, 5, 6].map(';
  const N = 'const plusFeatures = [1, 2, 3, 7, 4, 5, 6].map(';
  if (s.includes(N)) hechos.push('plusFeatures ya incluía f7');
  else if (s.includes(A)) { s = s.replace(A, N); hechos.push('plusFeatures incluye Opening Studio (f7)'); }
  else fallas.push('no ubico plusFeatures');

  const probs = [];
  if (bal(s, '{', '}') !== b0) probs.push('llaves');
  if (bal(s, '(', ')') !== p0) probs.push('paréntesis');
  if (bal(s, '[', ']') !== k0) probs.push('corchetes');
  if (/const CHECKOUT|CHECKOUT\s*\[|!CHECKOUT\./.test(s)) probs.push('referencia viva a CHECKOUT');
  if (/ctaHref/.test(s)) probs.push('referencia a ctaHref');
  if (/plus\.beta\./.test(s)) probs.push('referencia a plus.beta.*');
  if (!s.includes('[1, 2, 3, 7, 4, 5, 6]')) probs.push('f7 no quedó en el array');

  if (probs.length) fallas.push(P + ': ' + probs.join(', '));
  else {
    fs.writeFileSync(P + '.bak-fix', before);
    fs.writeFileSync(P, s);
    hechos.push(P + ' escrito ✔');
  }
}

/* ═══ 2 · plus.ts: feat.f7 en 4 idiomas + limpiar beta.body huérfano ═══ */
{
  const P = 'lib/i18n/plus.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let f7 = 0, bodies = 0;
    let out = before.split(/\r?\n/).map((linea) => {
      let l = linea;
      if (l.includes("'feat.f1'") && !l.includes("'feat.f7'")) {
        const valor = l.includes('プリセット') ? 'Opening Studio · 25 プリセット' : 'Opening Studio · 25 presets';
        const re = /('feat\.f6':\s*'[^']*')/;
        if (re.test(l)) { l = l.replace(re, "$1, 'feat.f7': '" + valor + "'"); f7++; }
        else fallas.push('plus.ts: línea de feat sin f6');
      }
      if (/'beta\.body':/.test(l)) {
        l = l.replace(/'beta\.body':\s*'[^']*'\s*,?\s*/g, () => { bodies++; return ''; });
      }
      return l;
    }).join(before.includes('\r\n') ? '\r\n' : '\n');
    if (out !== before) {
      fs.writeFileSync(P + '.bak-fix', before);
      fs.writeFileSync(P, out);
      if (f7) hechos.push('feat.f7 agregado en ' + f7 + ' idioma(s)');
      if (bodies) hechos.push(bodies + ' clave(s) beta.body huérfanas eliminadas');
    } else hechos.push('plus.ts ya estaba correcto');
  }
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }

console.log('\n═══ VERIFICACIÓN ═══');
const pp = fs.existsSync('components/PlusPricing.tsx') ? fs.readFileSync('components/PlusPricing.tsx', 'utf8') : '';
console.log((/plus\.beta\./.test(pp) ? '  ❌' : '  ✅') + ' sin referencias a plus.beta.*');
console.log((pp.includes('[1, 2, 3, 7, 4, 5, 6]') ? '  ✅' : '  ❌') + ' plusFeatures con Opening Studio');
const pt = fs.existsSync('lib/i18n/plus.ts') ? fs.readFileSync('lib/i18n/plus.ts', 'utf8') : '';
console.log('  feat.f7 presentes: ' + (pt.match(/'feat\.f7'/g) || []).length + ' / 4');
console.log('\n▶️  npm run build');