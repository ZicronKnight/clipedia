// patch-terms-refunds.mjs — fila legal con "Política de reembolsos" al pie de /terms
import fs from 'node:fs';
import path from 'node:path';

/* 1 · Ubicar la página de términos sin asumir la ruta */
let P = null;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/terms[\\/]?page\.tsx$/.test(p.replace(/\\/g, '/')) || /app[\\/]terms\.tsx$/.test(p.replace(/\\/g, '/'))) P = P || p;
  }
})('.');
if (!P) { console.error('❌ No encontré la página de /terms.'); process.exit(1); }
console.log('📄 Página detectada:', P.replace(/\\/g, '/'));

let s = fs.readFileSync(P, 'utf8');
if (s.includes('href="/refunds"')) { console.log('ℹ️ Ya tenía el link a reembolsos.'); process.exit(0); }
fs.writeFileSync(P + '.bak-refunds', s);

/* 2 · ¿Cliente con useI18n y t() en scope? */
const mHook = /const\s*\{([^}]*)\}\s*=\s*useI18n\(\)/.exec(s);
const usaT = mHook && /(^|[, ])\s*t\s*([, ]|$)/.test(mHook[1]);
const label = usaT ? "{t('refunds.nav')}" : 'Política de reembolsos';

/* 3 · Tag raíz del return para insertar antes de su cierre */
const mRoot = /return\s*\(\s*<([A-Za-z][\w]*)/.exec(s);
const mFrag = /return\s*\(\s*<>/.exec(s);
let lastClose;
if (mRoot) lastClose = s.lastIndexOf('</' + mRoot[1] + '>');
else if (mFrag) lastClose = s.lastIndexOf('</>');
else { console.error('❌ No ubico el tag raíz del return. NO se tocó nada.'); process.exit(1); }
if (lastClose < 0) { console.error('❌ No ubico el cierre raíz. NO se tocó nada.'); process.exit(1); }

const FILA = `      <p className="mt-10 border-t border-white/[0.07] pt-6 text-[11px] text-slate-500">
        <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">${label}</Link>
      </p>
`;
s = s.slice(0, lastClose) + FILA + s.slice(lastClose);

/* 4 · Import de Link si falta */
if (!/import Link from ['"]next\/link['"]/.test(s)) {
  const imports = [...s.matchAll(/^import[^\r\n]*$/gm)];
  const last = imports[imports.length - 1];
  const at = last ? last.index + last[0].length : 0;
  s = s.slice(0, at) + "\nimport Link from 'next/link';" + s.slice(at);
}

/* 5 · Verificación antes de escribir */
const problems = [];
if ((s.match(/href="\/refunds"/g) || []).length !== 1) problems.push('link a /refunds duplicado o ausente');
if ((s.match(/<Link\b/g) || []).length !== (s.match(/<\/Link>/g) || []).length) problems.push('tags Link desbalanceados');
if ((s.match(/<p\b/g) || []).length !== (s.match(/<\/p>/g) || []).length) problems.push('tags <p> desbalanceados');
if (usaT && !/useI18n/.test(s)) problems.push('se perdió useI18n');
if (problems.length) {
  console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
  process.exit(1);
}

fs.writeFileSync(P, s);
console.log('✅ Fila legal con "Política de reembolsos" al pie de /terms');
console.log('   label:', usaT ? 'traducido vía t()' : 'estático (página server)');
console.log('📦 Backup:', P + '.bak-refunds');
console.log('\n▶️  npm run build');