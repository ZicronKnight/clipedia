// titulos-marca-tools.mjs — Comment / Media / Opening Studio con el mismo título de marca
import fs from 'node:fs';

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;

/* ── 1 · Componente compartido del título ── */
const COMP = 'components/studio/StudioBrandTitle.tsx';
if (!fs.existsSync(COMP)) {
  fs.writeFileSync(COMP, `import React from 'react';

/**
 * Título de marca de las Creator Tools.
 * Primera palabra en blanco, "Studio" en degradado cian → violeta.
 * Mantiene el flujo de texto para que el truncate del contenedor siga funcionando.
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
  console.log('✅ creado ' + COMP);
} else {
  console.log('ℹ️  ya existía ' + COMP);
}

/* ── 2 · Parche de las tres cabeceras ── */
const TRABAJOS = [
  {
    path: 'components/studio/commentStudio.tsx',
    importAnchor: /import \{ UiIcon \} from '\.\/uiIcons';/,
    importLine: "import { StudioBrandTitle } from './StudioBrandTitle';",
    re: /<h2 className="text-sm font-black tracking-wide[^"]*">[\s\S]*?<\/h2>/,
    nuevo: '<h2 className="text-sm font-black tracking-tight sm:text-base"><StudioBrandTitle name="Comment" /></h2>',
    etiqueta: 'Comment Studio',
  },
  {
    path: 'components/studio/mediaLibrary.tsx',
    importAnchor: /from '\.\/sfxLibrary';/,
    importLine: "import { StudioBrandTitle } from './StudioBrandTitle';",
    re: /<h2 className="truncate text-\[16px\][^"]*">[\s\S]*?<\/h2>/,
    nuevo: '<h2 className="truncate text-[16px] font-black tracking-tight sm:text-[18px]"><StudioBrandTitle name="Media" /></h2>',
    etiqueta: 'Media Studio',
  },
  {
    path: 'components/studio/OpeningStudio.tsx',
    importAnchor: /import \{ createPortal \} from "react-dom";/,
    importLine: 'import { StudioBrandTitle } from "./StudioBrandTitle";',
    re: /<div className="text-sm font-black leading-tight[^"]*">[\s\S]*?<\/div>/,
    nuevo: '<div className="text-sm font-black leading-tight sm:text-base"><StudioBrandTitle name="Opening" /></div>',
    etiqueta: 'Opening Studio',
  },
];

const hechos = [], fallas = [];

for (const t of TRABAJOS) {
  if (!fs.existsSync(t.path)) { fallas.push('no existe ' + t.path); continue; }
  let s = fs.readFileSync(t.path, 'utf8');

  if (s.includes('StudioBrandTitle')) { hechos.push(t.etiqueta + ' (ya estaba)'); continue; }

  const coincidencias = s.match(new RegExp(t.re.source, 'g')) || [];
  if (coincidencias.length !== 1) {
    fallas.push(t.path + ': ancla del título con ' + coincidencias.length + ' coincidencias (se esperaba 1)');
    continue;
  }
  if (!t.importAnchor.test(s)) { fallas.push(t.path + ': no ubico el ancla de import'); continue; }

  const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
  fs.writeFileSync(t.path + '.bak-brandtitle', s);

  let out = s.replace(t.re, t.nuevo);
  out = out.replace(t.importAnchor, (m) => m + '\n' + t.importLine);

  const problemas = [];
  if (bal(out, '{', '}') !== b0) problemas.push('llaves desbalanceadas');
  if (bal(out, '(', ')') !== p0) problemas.push('paréntesis desbalanceados');
  if (!out.includes('StudioBrandTitle name=')) problemas.push('no quedó el título de marca');
  if (!out.includes('StudioBrandTitle')) problemas.push('falta el import');

  if (problemas.length) { fallas.push(t.path + ': ' + problemas.join(', ')); continue; }

  fs.writeFileSync(t.path, out);
  hechos.push(t.etiqueta);
}

console.log('\n═══ TÍTULOS UNIFICADOS ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }

console.log('\n   Blanco + degradado cian→violeta en las tres cabeceras,');
console.log('   igual que los botones del panel Herramientas.');
console.log('\n▶️  npm run build');
console.log('   git add . && git commit -m "Creator Tools: titulos de marca unificados (Comment/Media/Opening Studio)" && git push');