// estudio-creator-tools.mjs — 3 herramientas con diseño unificado, SVG propio y gate Plus
import fs from 'node:fs';

const P = 'components/studio/Studio.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('CREATOR_TOOLS')) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }
fs.writeFileSync(P + '.bak-creatortools', s);

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');

/* 1 · Imports */
const IMP = /import \{ OpeningStudio \} from '\.\/OpeningStudio';/;
const IMP_FALLBACK = /import \{ AnimPicker \} from '\.\/AnimPicker';/;
const anchorImp = IMP.test(s) ? IMP : IMP_FALLBACK;
if (!anchorImp.test(s)) { console.error('❌ No ubico el ancla de imports.'); process.exit(1); }
s = s.replace(anchorImp, (m) => m + "\nimport { CREATOR_TOOLS, IconToolLock } from './CreatorToolIcons';\nimport { creatorToolsDict } from '@/lib/i18n/creator-tools';");

/* 2 · locale disponible en el componente Studio */
const studioAt = s.indexOf('export default function Studio()');
if (studioAt < 0) { console.error('❌ No ubico el componente Studio.'); process.exit(1); }
const hookRe = /const \{ t \} = useI18n\(\);/;
const head = s.slice(0, studioAt);
let tail = s.slice(studioAt);
if (!hookRe.test(tail)) { console.error('❌ No ubico useI18n dentro de Studio.'); process.exit(1); }
tail = tail.replace(hookRe, 'const { t, locale } = useI18n();');
s = head + tail;

/* 3 · Bloque de las tres herramientas */
const START = '<p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t(\'studio.tools.global\')}</p>';
const END = "{t('studio.tools.openingPlus')}</p>}";
const i0 = s.indexOf(START);
const i1 = s.indexOf(END, i0);
if (i0 < 0 || i1 < 0) { console.error('❌ No ubico el bloque de herramientas. NO se tocó nada.'); process.exit(1); }
const iEnd = i1 + END.length;

const NUEVO = `<p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{t('studio.tools.global')}</p>
{CREATOR_TOOLS.map((tool) => {
  const L = creatorToolsDict(locale)[tool.id];
  const locked = tool.plus && !isPlus;
  const ToolIcon = tool.Icon;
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
      title={locked ? L.locked : L.desc}
      className={cx('group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition', tool.frame)}
    >
      <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition', tool.tile)}>
        <ToolIcon className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cx('block truncate text-[12.5px] font-black leading-tight', tool.title)}>{L.name}</span>
        <span className="mt-0.5 block truncate text-[9.5px] leading-tight text-slate-400">{L.desc}</span>
      </span>
      {tool.plus && (
        <span className="flex shrink-0 items-center gap-1 rounded-md border border-violet-400/40 bg-violet-400/10 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-violet-200">
          {locked && <IconToolLock className="h-2.5 w-2.5" />}
          PLUS
        </span>
      )}
    </button>
  );
})}
{!isPlus && <p className="px-1 text-[10px] leading-relaxed text-slate-500">{creatorToolsDict(locale).opening.locked}</p>}`;

s = s.slice(0, i0) + NUEVO + s.slice(iEnd);

/* 4 · Verificación */
const problems = [];
if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
if (!s.includes('CREATOR_TOOLS.map')) problems.push('no quedó el map de herramientas');
if (!s.includes('IconToolLock')) problems.push('falta el candado');
if (!s.includes('const { t, locale } = useI18n();')) problems.push('falta locale en Studio');
if (!s.includes("import { CREATOR_TOOLS, IconToolLock } from './CreatorToolIcons';")) problems.push('falta import de iconos');
if (!s.includes("import { creatorToolsDict } from '@/lib/i18n/creator-tools';")) problems.push('falta import del diccionario');
if (!s.includes('openingStudioOpen && isPlus')) problems.push('se perdió el gate Plus del modal');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('✅ Comment Studio · Media Studio · Opening Studio: mismo diseño, SVG propio, descripción traducida');
console.log('   Opening muestra candado + PLUS sin plan, y el modal sigue exigiendo isPlus');
console.log('📦 Backup:', P + '.bak-creatortools');
console.log('\n▶️  npm run build');