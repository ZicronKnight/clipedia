// plus-precios-freemius.mjs — fuera el cartel de beta + Opening Studio en las dos tarjetas Plus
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

  // a · el cartel de beta privada (condicionado a CHECKOUT vacío)
  const RE_BANNER = /\n[ \t]*\{!CHECKOUT\.mensual && !CHECKOUT\.anual && \([\s\S]*?\)\}/;
  if (RE_BANNER.test(s)) {
    s = s.replace(RE_BANNER, '');
    hechos.push('cartel de beta privada retirado');
  } else if (!before.includes('plus.beta.bold')) {
    hechos.push('cartel de beta ya no estaba');
  } else fallas.push('no ubico el bloque del cartel de beta');

  // b · ctaHref manual por mail (código muerto: los CTA usan PlusCheckoutButton)
  const RE_CTA = /\n[ \t]*const ctaHref = [\s\S]*?;\n/;
  if (RE_CTA.test(s)) { s = s.replace(RE_CTA, '\n'); hechos.push('ctaHref manual por email retirado'); }

  // c · CHECKOUT vacío, ya sin uso
  const LINE_CHECKOUT = "const CHECKOUT = { mensual: '', anual: '' };\n";
  if (s.includes(LINE_CHECKOUT)) { s = s.replace(LINE_CHECKOUT, ''); hechos.push('const CHECKOUT retirado'); }
  else if (s.includes('const CHECKOUT')) fallas.push('CHECKOUT existe con otra forma');

  // d · el comentario que describía la activación manual
  s = s.replace(
    '   CHECKOUT · pegá acá las URLs reales cuando conectes la pasarela.',
    '   CHECKOUT · lo abre PlusCheckoutButton (Freemius; Paddle de respaldo).'
  );
  s = s.replace(
    '   Vacías = activación manual por email (beta privada), sin callejones.',
    '   El acceso lo decide el servidor vía webhook, no el navegador.'
  );

  // e · Opening Studio entra justo después de Subtitle Studio
  const A_FEAT = 'const plusFeatures = [1, 2, 3, 4, 5, 6].map(';
  const N_FEAT = 'const plusFeatures = [1, 2, 3, 7, 4, 5, 6].map(';
  if (s.includes(N_FEAT)) hechos.push('plusFeatures ya incluía f7');
  else if (s.includes(A_FEAT)) { s = s.replace(A_FEAT, N_FEAT); hechos.push('plusFeatures ahora incluye Opening Studio (f7)'); }
  else fallas.push('no ubico la línea de plusFeatures');

  const problems = [];
  if (bal(s, '{', '}') !== b0) problems.push('llaves');
  if (bal(s, '(', ')') !== p0) problems.push('paréntesis');
  if (bal(s, '[', ']') !== k0) problems.push('corchetes');
  if (/CHECKOUT/.test(s)) problems.push('quedó una referencia a CHECKOUT');
  if (/ctaHref/.test(s)) problems.push('quedó una referencia a ctaHref');
  if (/plus\.beta\./.test(s)) problems.push('quedó una referencia a plus.beta.*');
  if (problems.length) fallas.push(P + ': ' + problems.join(', '));

  if (!fallas.length) {
    fs.writeFileSync(P + '.bak-precios', before);
    fs.writeFileSync(P, s);
    hechos.push(P + ' escrito');
  }
}

/* ═══ 2 · lib/i18n/plus.ts · feat.f7 en los 4 idiomas ═══ */
{
  const P = 'lib/i18n/plus.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    let n = 0;
    const out = before.split(/\r?\n/).map((linea) => {
      if (!linea.includes("'feat.f1'") || linea.includes("'feat.f7'")) return linea;
      const ja = linea.includes('プリセット');
      const valor = ja ? 'Opening Studio · 25 プリセット' : 'Opening Studio · 25 presets';
      const re = /('feat\.f6':\s*'[^']*')/;
      if (!re.test(linea)) { fallas.push('plus.ts: línea de feat sin f6'); return linea; }
      n++;
      return linea.replace(re, "$1, 'feat.f7': '" + valor + "'");
    }).join(before.includes('\r\n') ? '\r\n' : '\n');
    if (n) {
      fs.writeFileSync(P + '.bak-precios', before);
      fs.writeFileSync(P, out);
      hechos.push('feat.f7 (Opening Studio) agregado en ' + n + ' idioma(s)');
    } else hechos.push('plus.ts: feat.f7 ya estaba');
  }
}

/* ═══ 3 · FAQ structured data: fuera la mención a la beta en las dos páginas ═══ */
for (const P of ['app/plus/page.tsx', 'app/[locale]/plus/page.tsx']) {
  if (!fs.existsSync(P)) { fallas.push('no existe ' + P); continue; }
  const before = fs.readFileSync(P, 'utf8');
  const re = /\s*Durante la beta privada[^']*/g;
  if (!re.test(before)) { hechos.push(P + ': sin mención a la beta'); continue; }
  const out = before.replace(/\s*Durante la beta privada[^']*/g, '');
  fs.writeFileSync(P + '.bak-precios', before);
  fs.writeFileSync(P, out);
  hechos.push(P + ': mención a la beta privada retirada del FAQ');
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) {
  console.log('\n═══ NO SE ESCRIBIÓ PlusPricing ═══');
  fallas.forEach((f) => console.log('  ❌ ' + f));
}
console.log('\n▶️  npm run build');