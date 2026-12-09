// instalar-logos-creator-tools.mjs — tus PNG de public/logo/ en Creator Tools
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'public/logo';
if (!fs.existsSync(DIR)) { console.error('❌ No existe ' + DIR); process.exit(1); }
const files = fs.readdirSync(DIR).filter((f) => /\.(png|webp|svg)$/i.test(f));
if (files.length < 3) { console.error('❌ Hay ' + files.length + ' imagen(es) en ' + DIR + '; necesito 3.'); process.exit(1); }

/* 1 · Mapeo: override por CLI > heurística por nombre > eliminación */
const override = {};
for (const a of process.argv.slice(2)) {
  const m = /^(comment|media|opening)=(.+)$/.exec(a);
  if (m) override[m[1]] = path.basename(m[2]);
}
const HEUR = {
  comment: /comment|coment|chat|bubble|burbuja|mensaje|msg/i,
  media: /media|medio|sticker|film|sfx|audio|sonido|library/i,
  opening: /opening|intro|apertura|open/i,
};
const map = { ...override };
const used = new Set(Object.values(map));
for (const id of ['comment', 'media', 'opening']) {
  if (map[id]) continue;
  const hit = files.find((f) => !used.has(f) && HEUR[id].test(f));
  if (hit) { map[id] = hit; used.add(hit); }
}
const libres = files.filter((f) => !used.has(f));
for (const id of ['comment', 'media', 'opening']) {
  if (map[id]) continue;
  if (libres.length === 1 || (files.length === 3 && libres.length)) {
    map[id] = libres.shift(); used.add(map[id]);
  }
}
if (!map.comment || !map.media || !map.opening) {
  console.error('❌ No pude mapear los 3 logos. Archivos encontrados:');
  files.forEach((f) => console.error('   · ' + f));
  console.error('\n▶️  Reintentá indicando cuál es cuál:');
  console.error('   node instalar-logos-creator-tools.mjs comment=AAA.png media=BBB.png opening=CCC.png');
  process.exit(1);
}
console.log('═══ MAPEO ═══');
console.log('  Comment Studio → ' + map.comment);
console.log('  Media Studio   → ' + map.media);
console.log('  Opening Studio → ' + map.opening);
console.log('  (si alguno está cruzado: node instalar-logos-creator-tools.mjs comment=… media=… opening=…)\n');

/* 2 · Módulo de rutas */
fs.mkdirSync('lib', { recursive: true });
fs.writeFileSync('lib/creator-tool-logos.ts', `// Generado por instalar-logos-creator-tools.mjs — logos de Clipedia Creator Tools
export const CREATOR_TOOL_LOGOS = {
  comment: '/logo/${map.comment}',
  media: '/logo/${map.media}',
  opening: '/logo/${map.opening}',
} as const;

export type CreatorToolId = keyof typeof CREATOR_TOOL_LOGOS;

export const CREATOR_TOOLS: { id: CreatorToolId; labelKey: string; plus: boolean }[] = [
  { id: 'comment', labelKey: 'studio.tools.comments', plus: false },
  { id: 'media', labelKey: 'studio.tools.media', plus: false },
  { id: 'opening', labelKey: 'studio.tools.opening', plus: true },
];
`);
console.log('✅ lib/creator-tool-logos.ts');

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const done = [], fails = [];
function edit(P, fn, checks) {
  if (!fs.existsSync(P)) { fails.push('no existe ' + P); return; }
  const before = fs.readFileSync(P, 'utf8');
  const b0 = bal(before, '{', '}'), p0 = bal(before, '(', ')');
  const after = fn(before);
  if (after === null || after === before) { fails.push('sin cambios / ancla no encontrada: ' + P); return; }
  const problems = [];
  if (bal(after, '{', '}') !== b0) problems.push('llaves desbalanceadas');
  if (bal(after, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
  for (const c of checks || []) if (!c.test(after)) problems.push('falta ' + c);
  if (problems.length) { fails.push(P + ': ' + problems.join(', ')); return; }
  fs.writeFileSync(P + '.bak-logos', before);
  fs.writeFileSync(P, after);
  done.push(P);
}
const IMP = "import { CREATOR_TOOL_LOGOS } from '@/lib/creator-tool-logos';";
const addImport = (s, anchorRe, line) => (s.includes('creator-tool-logos') ? s : s.replace(anchorRe, (m) => m + '\n' + line));
const tile = (src, box, img) =>
  `<span className="${box}"><img src={CREATOR_TOOL_LOGOS.${src}} alt="" aria-hidden="true" draggable={false} className="${img}" /></span>`;

/* 3 · Studio: los tres botones unificados */
edit('components/studio/Studio.tsx', (s) => {
  let out = addImport(s, /import \{ OpeningStudio \} from '\.\/OpeningStudio';|import \{ AnimPicker \} from '\.\/AnimPicker';/,
    "import { CREATOR_TOOLS, CREATOR_TOOL_LOGOS } from '@/lib/creator-tool-logos';");
  const iOnClick = out.indexOf('setCommentStudioOpen(true)');
  if (iOnClick < 0) return null;
  const start = out.lastIndexOf('<button', iOnClick);
  if (start < 0) return null;
  let end = -1;
  const iPlus = out.indexOf("t('studio.tools.openingPlus')", start);
  if (iPlus > 0) { const c = out.indexOf('</p>}', iPlus); if (c > 0) end = c + 5; }
  if (end < 0) { const g = out.indexOf('grid grid-cols-3 gap-1.5 pt-1', start); if (g < 0) return null; end = out.lastIndexOf('<div', g); }
  if (end <= start) return null;

  const BLOQUE = `{CREATOR_TOOLS.map((tool) => {
  const locked = tool.plus && !isPlus;
  return (
    <button
      key={tool.id}
      type="button"
      onClick={() => {
        if (tool.id === 'comment') { setCommentStudioOpen(true); return; }
        if (tool.id === 'media') { setMediaLibOpen(true); return; }
        if (isPlus) setOpeningStudioOpen(true);
        else window.location.href = '/plus';
      }}
      className="group flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-[#0a1120]/80 px-2.5 py-2 text-left transition hover:border-cyan-400/40 hover:bg-[#0d1a2e]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#060b16] transition group-hover:border-cyan-400/30">
        <img src={CREATOR_TOOL_LOGOS[tool.id]} alt="" aria-hidden="true" draggable={false} className="h-7 w-7 object-contain drop-shadow-[0_2px_6px_rgba(34,211,238,0.25)]" />
      </span>
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold text-slate-100">{t(tool.labelKey)}</span>
      {tool.plus && (
        <span className="flex shrink-0 items-center gap-1 rounded-md border border-violet-400/40 bg-violet-400/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-violet-200">
          {locked && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-2.5 w-2.5" aria-hidden="true">
              <path d="M6.5 10.5h11v9h-11z" /><path d="M9 10.5V7.8a3 3 0 0 1 6 0v2.7" />
            </svg>
          )}
          PLUS
        </span>
      )}
    </button>
  );
})}
{!isPlus && <p className="px-1 text-[10px] leading-relaxed text-slate-500">{t('studio.tools.openingPlus')}</p>}`;
  return out.slice(0, start) + BLOQUE + out.slice(end);
}, [/CREATOR_TOOLS\.map/, /CREATOR_TOOL_LOGOS\[tool\.id\]/, /setOpeningStudioOpen\(true\)/]);

/* 4 · Cabecera de Comment Studio */
edit('components/studio/commentStudio.tsx', (s) => {
  let out = addImport(s, /import \{ UiIcon \} from '\.\/uiIcons';/, IMP);
  const re = /<span[^>]*h-8 w-8[^>]*>[\s\S]*?<\/span>/;
  if (!re.test(out)) return null;
  return out.replace(re, tile('comment',
    'flex h-9 w-9 shrink-0 items-center justify-center',
    'h-9 w-9 object-contain drop-shadow-[0_2px_8px_rgba(34,211,238,0.28)]'));
}, [/CREATOR_TOOL_LOGOS\.comment/]);

/* 5 · Cabecera de Media Studio */
edit('components/studio/mediaLibrary.tsx', (s) => {
  let out = addImport(s, /from '\.\/sfxLibrary';/, IMP);
  const re = /<span[^>]*h-9 w-9[^>]*bg-gradient-to-br[^>]*>[\s\S]*?<\/span>/;
  if (!re.test(out)) return null;
  return out.replace(re, tile('media',
    'flex h-10 w-10 shrink-0 items-center justify-center',
    'h-10 w-10 object-contain drop-shadow-[0_2px_8px_rgba(34,211,238,0.28)]'));
}, [/CREATOR_TOOL_LOGOS\.media/]);

/* 6 · Cabecera de Opening Studio */
edit('components/studio/OpeningStudio.tsx', (s) => {
  let out = addImport(s, /import \{ createPortal \} from "react-dom";/, 'import { CREATOR_TOOL_LOGOS } from "@/lib/creator-tool-logos";');
  const re = /<div[^>]*h-10 w-10[^>]*bg-gradient-to-br[^>]*>[\s\S]*?<\/div>/;
  if (!re.test(out)) return null;
  return out.replace(re,
    '<div className="flex h-11 w-11 shrink-0 items-center justify-center sm:h-12 sm:w-12">' +
    '<img src={CREATOR_TOOL_LOGOS.opening} alt="" aria-hidden="true" draggable={false} className="h-11 w-11 object-contain drop-shadow-[0_2px_10px_rgba(139,92,246,0.35)] sm:h-12 sm:w-12" />' +
    '</div>');
}, [/CREATOR_TOOL_LOGOS\.opening/]);

console.log('═══ ARCHIVOS ═══');
done.forEach((d) => console.log('  ✅ ' + d));
if (fails.length) { console.log('\n═══ REVISAR ═══'); fails.forEach((f) => console.log('  ❌ ' + f)); }
console.log('\n▶️  npm run build');