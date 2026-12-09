// comparativa-mobile-studios.mjs — la comparativa entra en el celular + grupo Subtitle/Opening Studio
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

  const paso = (a, b, nombre) => {
    if (s.includes(b)) { hechos.push(nombre + ' (ya estaba)'); return; }
    if (!s.includes(a)) { fallas.push('ancla no encontrada: ' + nombre); return; }
    s = s.replace(a, b);
    hechos.push(nombre);
  };

  paso('<div className="min-w-[610px]">',
       '<div className="min-w-0 sm:min-w-[610px]">',
       'ancho mínimo sólo desde sm');

  paso('grid grid-cols-[minmax(0,1fr)_130px_140px] gap-3 border-b border-white/[0.14] bg-[#0e1120] px-5 py-4 shadow-[0_6px_16px_rgba(4,6,14,0.75)] sm:grid-cols-[minmax(0,1fr)_160px_170px]',
       'grid grid-cols-[minmax(0,1fr)_68px_68px] gap-2 border-b border-white/[0.14] bg-[#0e1120] px-3 py-3 shadow-[0_6px_16px_rgba(4,6,14,0.75)] sm:grid-cols-[minmax(0,1fr)_160px_170px] sm:gap-3 sm:px-5 sm:py-4',
       'cabecera compacta en mobile');

  paso("'grid grid-cols-[minmax(0,1fr)_130px_140px] items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.02] sm:grid-cols-[minmax(0,1fr)_160px_170px]'",
       "'grid grid-cols-[minmax(0,1fr)_68px_68px] items-center gap-2 px-3 py-3 transition-colors hover:bg-white/[0.02] sm:grid-cols-[minmax(0,1fr)_160px_170px] sm:gap-3 sm:px-5'",
       'filas compactas en mobile');

  paso('relative z-10 flex items-center gap-2 border-b border-white/[0.08] bg-[#0a0d18] px-5 py-3',
       'relative z-10 flex items-center gap-2 border-b border-white/[0.08] bg-[#0a0d18] px-3 py-3 sm:px-5',
       'rótulo de grupo con padding mobile');

  paso('<span className="text-[10px] font-semibold uppercase tracking-[.15em]" style={{ color: g.hue }}>',
       '<span className="min-w-0 text-[10px] font-semibold uppercase leading-4 tracking-[.12em] sm:tracking-[.15em]" style={{ color: g.hue }}>',
       'rótulo de grupo puede wrapping');

  paso('<p className="text-[12px] leading-5 text-slate-300">{t(\'plus.cmp.\' + r.l)}</p>',
       '<p className="text-[11px] leading-4 text-slate-300 sm:text-[12px] sm:leading-5">{t(\'plus.cmp.\' + r.l)}</p>',
       'texto de función compacto');

  paso("'text-[12px] font-bold leading-tight'",
       "'text-center text-[10px] font-bold leading-tight sm:text-[12px]'",
       'valores centrados y compactos');

  paso('<span className="text-center text-[11px] font-semibold text-slate-300">{t(\'plus.cmp.colFree\')}</span>',
       '<span className="text-center text-[10px] font-semibold text-slate-300 sm:text-[11px]">{t(\'plus.cmp.colFree\')}</span>',
       'cabecera Free compacta');

  paso('<span className="text-center text-[11px] font-semibold text-violet-200">{t(\'plus.cmp.colPlus\')}</span>',
       '<span className="text-center text-[10px] font-semibold text-violet-200 sm:text-[11px]">{t(\'plus.cmp.colPlus\')}</span>',
       'cabecera Plus compacta');

  const ANCLA_G3 = "  {\n    g: 'g3', hue: '#34d399',";
  const GRUPO = "  {\n    g: 'g5', hue: '#f472b6',\n    rows: [\n      { l: 'g5r1', free: false, plus: true },\n      { l: 'g5r2', free: false, plus: true },\n      { l: 'g5r3', free: false, plus: true },\n    ],\n  },\n";
  if (s.includes("g: 'g5'")) hechos.push('grupo g5 (ya estaba)');
  else if (s.includes(ANCLA_G3)) { s = s.replace(ANCLA_G3, GRUPO + ANCLA_G3); hechos.push('grupo Subtitle/Opening Studio agregado a la matriz'); }
  else fallas.push('no ubico el grupo g3 de la MATRIX');

  const probs = [...fallas];
  if (bal(s, '{', '}') !== b0) probs.push('llaves desbalanceadas');
  if (bal(s, '(', ')') !== p0) probs.push('paréntesis desbalanceados');
  if (bal(s, '[', ']') !== k0) probs.push('corchetes desbalanceados');
  if (probs.length) {
    console.error('❌ PlusPricing NO se escribió:');
    probs.forEach((p) => console.error('   · ' + p));
  } else {
    fs.writeFileSync(P + '.bak-cmp', before);
    fs.writeFileSync(P, s);
    hechos.push(P + ' escrito ✔');
  }
}

/* ═══ 2 · lib/i18n/plus.ts · claves del grupo nuevo en 4 idiomas ═══ */
{
  const P = 'lib/i18n/plus.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    const TXT = {
      es: { g5: 'Subtitle y Opening Studio', g5r1: 'Subtitle Studio · 16 presets de subtítulos', g5r2: 'Efectos de subtítulo y presets propios', g5r3: 'Opening Studio · 25 presets de intro' },
      en: { g5: 'Subtitle & Opening Studio', g5r1: 'Subtitle Studio · 16 subtitle presets', g5r2: 'Subtitle effects and saved custom presets', g5r3: 'Opening Studio · 25 intro presets' },
      pt: { g5: 'Subtitle e Opening Studio', g5r1: 'Subtitle Studio · 16 presets de legendas', g5r2: 'Efeitos de legenda e presets próprios', g5r3: 'Opening Studio · 25 presets de intro' },
      ja: { g5: 'Subtitle と Opening Studio', g5r1: 'Subtitle Studio · 字幕プリセット 16 種', g5r2: '字幕エフェクトと自作プリセットの保存', g5r3: 'Opening Studio · イントロプリセット 25 種' },
    };
    const MARCAS = [['ja', /ダウンロード|水印/], ['es', /Descargá y exportá/], ['pt', /Baixe e exporte/], ['en', /Download and export/]];
    let lang = null, n = 0;
    const out = before.split(/\r?\n/).map((linea) => {
      for (const [lg, re] of MARCAS) if (re.test(linea)) { lang = lg; break; }
      if (!lang || !linea.includes("'cmp.foot'") || linea.includes("'cmp.g5'")) return linea;
      const t = TXT[lang];
      const bloque = "'cmp.g5': '" + t.g5 + "', 'cmp.g5r1': '" + t.g5r1 + "', 'cmp.g5r2': '" + t.g5r2 + "', 'cmp.g5r3': '" + t.g5r3 + "', ";
      n++;
      return linea.replace("'cmp.foot':", bloque + "'cmp.foot':");
    }).join(before.includes('\r\n') ? '\r\n' : '\n');

    if (n) {
      fs.writeFileSync(P + '.bak-cmp', before);
      fs.writeFileSync(P, out);
      hechos.push('claves cmp.g5* en ' + n + ' idioma(s)');
    } else if (before.includes("'cmp.g5'")) hechos.push('plus.ts: cmp.g5 ya estaba');
    else fallas.push('plus.ts: no ubico cmp.foot para insertar');
  }
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }

console.log('\n═══ VERIFICACIÓN ═══');
const pp = fs.existsSync('components/PlusPricing.tsx') ? fs.readFileSync('components/PlusPricing.tsx', 'utf8') : '';
const pt = fs.existsSync('lib/i18n/plus.ts') ? fs.readFileSync('lib/i18n/plus.ts', 'utf8') : '';
console.log((pp.includes('min-w-0 sm:min-w-[610px]') ? '  ✅' : '  ❌') + ' tabla sin ancho mínimo en mobile');
console.log((pp.includes("g: 'g5'") ? '  ✅' : '  ❌') + ' grupo g5 en la matriz');
console.log('  cmp.g5 en diccionario: ' + (pt.match(/'cmp\.g5'/g) || []).length + ' / 4');
console.log('  cmp.g5r1 en diccionario: ' + (pt.match(/'cmp\.g5r1'/g) || []).length + ' / 4');
console.log('\n▶️  npm run build');