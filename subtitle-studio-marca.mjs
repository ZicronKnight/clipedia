// subtitle-studio-marca.mjs — Subtitle Studio: nombre sin "Plus", logo propio y título de marca
import fs from 'node:fs';
import path from 'node:path';

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const hechos = [], fallas = [];

/* ── 1 · Detectar el logo nuevo en public/logo ── */
const DIR = 'public/logo';
if (!fs.existsSync(DIR)) { console.error('❌ No existe ' + DIR); process.exit(1); }
const imgs = fs.readdirSync(DIR).filter((f) => /\.(png|webp|svg)$/i.test(f));
let override = null;
for (const a of process.argv.slice(2)) {
  const m = /^subtitle=(.+)$/.exec(a);
  if (m) override = path.basename(m[1]);
}
const otros = /comment|media|opening|coment|medio/i;
const candidato = override
  || imgs.find((f) => /subtitle|subtitulo|subs|caption|srt/i.test(f) && !otros.test(f))
  || imgs.find((f) => !otros.test(f) && /logo/i.test(f));
if (!candidato || !fs.existsSync(path.join(DIR, candidato))) {
  console.error('❌ No pude identificar el logo de Subtitle Studio. Archivos en public/logo:');
  imgs.forEach((f) => console.error('   · ' + f));
  console.error('\n▶️  Reintentá indicando el archivo: node subtitle-studio-marca.mjs subtitle=MiLogo.png');
  process.exit(1);
}
const LOGO_SRC = '/logo/' + candidato;
console.log('═══ LOGO ═══\n  Subtitle Studio → ' + candidato + '\n');

/* ── 2 · Export del logo (sin tocar el union de las otras 3 herramientas) ── */
const LOGOS = 'lib/creator-tool-logos.ts';
{
  const linea = `export const SUBTITLE_STUDIO_LOGO = '${LOGO_SRC}';`;
  if (!fs.existsSync(LOGOS)) {
    fs.mkdirSync('lib', { recursive: true });
    fs.writeFileSync(LOGOS, '// Logos de las herramientas de Clipedia\n' + linea + '\n');
    hechos.push(LOGOS + ' (creado)');
  } else {
    let s = fs.readFileSync(LOGOS, 'utf8');
    if (/export const SUBTITLE_STUDIO_LOGO/.test(s)) {
      const next = s.replace(/export const SUBTITLE_STUDIO_LOGO = '[^']*';/, linea);
      if (next !== s) { fs.writeFileSync(LOGOS + '.bak-sub', s); fs.writeFileSync(LOGOS, next); hechos.push(LOGOS + ' (actualizado)'); }
      else hechos.push(LOGOS + ' (ya estaba)');
    } else {
      fs.writeFileSync(LOGOS + '.bak-sub', s);
      fs.writeFileSync(LOGOS, s.replace(/\s*$/, '\n') + '\n' + linea + '\n');
      hechos.push(LOGOS);
    }
  }
}

/* ── 3 · Componente de título de marca (se crea si falta) ── */
const BRAND = 'components/studio/StudioBrandTitle.tsx';
if (!fs.existsSync(BRAND)) {
  fs.writeFileSync(BRAND, `import React from 'react';

/**
 * Título de marca de las herramientas de Clipedia.
 * Primera palabra en blanco, "Studio" en degradado cian → violeta.
 */
export function StudioBrandTitle({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={className}>
      <span className="text-white">{name}</span>{' '}
      <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(34,211,238,0.25)]">
        Studio
      </span>
    </span>
  );
}

export default StudioBrandTitle;
`);
  hechos.push(BRAND + ' (creado)');
}

const IMPORTS = "import { StudioBrandTitle } from './StudioBrandTitle';\nimport { SUBTITLE_STUDIO_LOGO } from '@/lib/creator-tool-logos';";
function addImports(s, anchorRe) {
  let out = s;
  if (!out.includes("from './StudioBrandTitle'")) {
    if (!anchorRe.test(out)) return null;
    out = out.replace(anchorRe, (m) => m + '\n' + IMPORTS);
  } else if (!out.includes('SUBTITLE_STUDIO_LOGO')) {
    out = out.replace(/import \{ StudioBrandTitle \} from '\.\/StudioBrandTitle';/, (m) => m + "\nimport { SUBTITLE_STUDIO_LOGO } from '@/lib/creator-tool-logos';");
  }
  return out;
}

/* ── 4 · SubtitleStudioPlus.tsx: cabecera + pantalla de gate ── */
{
  const P = 'components/studio/SubtitleStudioPlus.tsx';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    const b0 = bal(before, '{', '}'), p0 = bal(before, '(', ')');
    let s = addImports(before, /import React, \{ useEffect, useRef, useState \} from 'react';/);
    if (s === null) fallas.push(P + ': no ubico el ancla de imports');
    else {
      const cambios = [];

      const RE_HEAD_ICON = /<div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400\/30[^"]*"[^>]*>✦<\/div>/;
      if (RE_HEAD_ICON.test(s)) {
        s = s.replace(RE_HEAD_ICON,
          '<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#060b16]">' +
          '<img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-9 w-9 object-contain drop-shadow-[0_2px_10px_rgba(139,92,246,0.4)]" />' +
          '</div>');
        cambios.push('icono de cabecera');
      }

      const RE_HEAD_TITLE = /<h2 className="text-base font-black text-white sm:text-lg">Subtitle Studio<\/h2>/;
      if (RE_HEAD_TITLE.test(s)) {
        s = s.replace(RE_HEAD_TITLE, '<h2 className="text-base font-black sm:text-lg"><StudioBrandTitle name="Subtitle" /></h2>');
        cambios.push('título de marca en cabecera');
      }

      const RE_GATE_ICON = /<div className="mx-auto mb-3 flex h-14 w-14[^"]*"[^>]*>\s*<span className="text-3xl">✦<\/span>\s*<\/div>/;
      if (RE_GATE_ICON.test(s)) {
        s = s.replace(RE_GATE_ICON,
          '<div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center">' +
          '<img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-16 w-16 object-contain drop-shadow-[0_4px_18px_rgba(139,92,246,0.45)]" />' +
          '</div>');
        cambios.push('icono del gate Plus');
      }

      const RE_GATE_TITLE = /<h2 className="text-xl font-black text-white">Subtitle Studio Plus<\/h2>/;
      if (RE_GATE_TITLE.test(s)) {
        s = s.replace(RE_GATE_TITLE, '<h2 className="text-xl font-black"><StudioBrandTitle name="Subtitle" /></h2>');
        cambios.push('nombre sin Plus en el gate');
      }

      const problems = [];
      if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
      if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
      if (!s.includes('SUBTITLE_STUDIO_LOGO')) problems.push('falta el logo');
      if (!s.includes('StudioBrandTitle name="Subtitle"')) problems.push('falta el título de marca');
      if (s.includes('>Subtitle Studio Plus<')) problems.push('quedó el nombre con Plus');
      if (!s.includes('export function SubtitleStudioModal')) problems.push('se perdió el componente');

      if (problems.length) fallas.push(P + ': ' + problems.join(', '));
      else if (!cambios.length) hechos.push(P + ' (ya estaba)');
      else { fs.writeFileSync(P + '.bak-sub', before); fs.writeFileSync(P, s); hechos.push(P + ' · ' + cambios.join(' · ')); }
    }
  }
}

/* ── 5 · Studio.tsx: tarjeta del panel Estilo ── */
{
  const P = 'components/studio/Studio.tsx';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    const b0 = bal(before, '{', '}'), p0 = bal(before, '(', ')');
    const anchor = /import \{ SubtitleStudioModal, type SubtitleStudioStyle, type SubtitleStudioTarget \} from '\.\/SubtitleStudioPlus';|import \{ AnimPicker \} from '\.\/AnimPicker';/;
    let s = addImports(before, anchor);
    if (s === null) fallas.push(P + ': no ubico el ancla de imports');
    else {
      const cambios = [];

      const RE_CARD_ICON = /<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500\/15 text-lg text-violet-300">✦<\/span>/;
      if (RE_CARD_ICON.test(s)) {
        s = s.replace(RE_CARD_ICON,
          '<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#060b16]">' +
          '<img src={SUBTITLE_STUDIO_LOGO} alt="" aria-hidden="true" draggable={false} className="h-7 w-7 object-contain drop-shadow-[0_2px_8px_rgba(139,92,246,0.35)]" />' +
          '</span>');
        cambios.push('logo en la tarjeta');
      }

      const RE_CARD_TITLE = /<p className="text-xs font-black text-white">\{t\('studio\.style\.studioTitle'\)\}<\/p>/;
      if (RE_CARD_TITLE.test(s)) {
        s = s.replace(RE_CARD_TITLE, '<p className="text-xs font-black"><StudioBrandTitle name="Subtitle" /></p>');
        cambios.push('título de marca en la tarjeta');
      }

      const problems = [];
      if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
      if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
      if (!s.includes('SUBTITLE_STUDIO_LOGO')) problems.push('falta el logo');
      if (!s.includes('StudioBrandTitle name="Subtitle"')) problems.push('falta el título de marca');
      if (!s.includes('setSubtitleStudioOpen(true)')) problems.push('se perdió el botón de apertura');

      if (problems.length) fallas.push(P + ': ' + problems.join(', '));
      else if (!cambios.length) hechos.push(P + ' (ya estaba)');
      else { fs.writeFileSync(P + '.bak-sub', before); fs.writeFileSync(P, s); hechos.push(P + ' · ' + cambios.join(' · ')); }
    }
  }
}

/* ── 6 · Diccionarios: fuera "Plus" del nombre y fuera ✦ del botón ── */
{
  let tocados = 0, renombres = 0, chispas = 0;
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak-/.test(e.name)) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name)) {
        const before = fs.readFileSync(p, 'utf8');
        let s = before;
        const n = s.split('Subtitle Studio Plus').length - 1;
        if (n) { s = s.split('Subtitle Studio Plus').join('Subtitle Studio'); renombres += n; }
        s = s.replace(/(['"`])✦\s*([^'"`]*Subtitle Studio[^'"`]*)\1/g, (m, q, txt) => { chispas++; return q + txt + q; });
        if (s !== before) {
          fs.writeFileSync(p + '.bak-sub', before);
          fs.writeFileSync(p, s);
          tocados++;
          hechos.push(p.replace(/\\/g, '/'));
        }
      }
    }
  })('lib/i18n');
  console.log('  diccionarios: ' + tocados + ' archivo(s) · ' + renombres + ' nombre(s) sin Plus · ' + chispas + ' botón(es) sin ✦');
}

/* ── 7 · Verificación final ── */
let restantes = 0;
for (const P of ['components/studio/SubtitleStudioPlus.tsx', 'components/studio/Studio.tsx']) {
  if (fs.existsSync(P) && /Subtitle Studio Plus/.test(fs.readFileSync(P, 'utf8'))) restantes++;
}

console.log('\n═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }
console.log(restantes === 0
  ? '\n✅ El nombre visible ya es "Subtitle Studio" (el gate Plus y el badge siguen intactos)'
  : '\n⚠️ Queda "Subtitle Studio Plus" en ' + restantes + ' archivo(s)');
console.log('\n▶️  npm run build');
console.log('   git add . && git commit -m "Subtitle Studio: nombre sin Plus, logo propio y titulo de marca" && git push');