// logos-en-botones-tools.mjs — los 3 botones de Creator Tools usan tus PNG de public/logo/
import fs from 'node:fs';

const P = 'components/studio/Studio.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
if (!fs.existsSync('lib/creator-tool-logos.ts')) {
  console.error('❌ Falta lib/creator-tool-logos.ts — corré primero instalar-logos-creator-tools.mjs');
  process.exit(1);
}
let s = fs.readFileSync(P, 'utf8');
if (s.includes('CREATOR_TOOL_LOGOS[tool.id]')) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')');
fs.writeFileSync(P + '.bak-logosbtn', s);

const hechos = [];

/* 1 · Import del módulo de logos */
if (!s.includes("from '@/lib/creator-tool-logos'")) {
  const ANCLA = "import { creatorToolsDict } from '@/lib/i18n/creator-tools';";
  if (!s.includes(ANCLA)) { console.error('❌ No ubico el import de creator-tools. NO se tocó nada.'); process.exit(1); }
  s = s.replace(ANCLA, ANCLA + "\nimport { CREATOR_TOOL_LOGOS } from '@/lib/creator-tool-logos';");
  hechos.push('import de CREATOR_TOOL_LOGOS');
}

/* 2 · Tile neutro + PNG en lugar del SVG (el logo ya trae su propio degradado) */
const RE_TILE = /[ \t]*<span className=\{cx\('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition', tool\.tile\)\}>\s*<ToolIcon className="h-\[18px\] w-\[18px\]" \/>\s*<\/span>/;
if (!RE_TILE.test(s)) {
  console.error('❌ No ubico el tile con <ToolIcon>. NO se tocó nada.');
  process.exit(1);
}
s = s.replace(RE_TILE,
`      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#060b16] transition group-hover:border-cyan-400/30">
        <img
          src={CREATOR_TOOL_LOGOS[tool.id]}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-7 w-7 object-contain drop-shadow-[0_2px_6px_rgba(34,211,238,0.25)]"
        />
      </span>`);
hechos.push('tile neutro + <img> con tu logo');

/* 3 · Retirar la constante ToolIcon que ya no se usa (evita el no-unused-vars del build) */
const RE_CONST = /[ \t]*const ToolIcon = tool\.Icon;\r?\n/;
if (RE_CONST.test(s)) {
  s = s.replace(RE_CONST, '');
  hechos.push('const ToolIcon sin uso retirada');
}

/* Verificación */
const problems = [];
if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');
if (!s.includes('CREATOR_TOOL_LOGOS[tool.id]')) problems.push('no quedó el src del logo');
if (s.includes('<ToolIcon')) problems.push('quedó un <ToolIcon> suelto');
if (/const ToolIcon\s*=/.test(s)) problems.push('quedó la constante ToolIcon');
if (!s.includes('IconToolLock')) problems.push('se perdió el candado PLUS');
if (!s.includes('CREATOR_TOOLS.map')) problems.push('se perdió el map de herramientas');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('✅ Studio.tsx actualizado:');
hechos.forEach((h) => console.log('   · ' + h));
console.log('\n   Los 3 botones quedan idénticos en estructura; lo que los distingue es tu logo.');
console.log('   El gate PLUS y el candado siguen intactos.');
console.log('📦 Backup:', P + '.bak-logosbtn');
console.log('\n▶️  npm run build');
console.log('   git add . && git commit -m "Creator Tools: logos PNG propios en botones y cabeceras" && git push');