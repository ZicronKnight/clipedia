// quitar-nombre-privacy.mjs — saca el nombre de /privacy y barre el repo completo
import fs from 'node:fs';
import path from 'node:path';

const P = 'app/privacy/page.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

if (!s.includes('Pablo Homrich')) {
  console.log('ℹ️ privacy ya no tenía el nombre.');
} else {
  fs.writeFileSync(P + '.bak-nombre2', s);
  // Frase exacta de la cláusula 1, tolerante a espacios dentro del <strong>
  const RE = /Clipedia es operado por\s*<strong[^>]*>\s*Pablo Homrich\s*<\/strong>\s*,\s*con domicilio en Uruguay\./;
  if (!RE.test(s)) {
    console.error('❌ No ubico la frase exacta de la cláusula 1. NO se tocó nada.');
    process.exit(1);
  }
  s = s.replace(RE, '<strong className="font-semibold text-slate-200">Clipedia</strong> se opera desde Uruguay.');
  if (s.includes('Pablo Homrich')) { console.error('❌ Quedó una mención. NO se escribió.'); process.exit(1); }
  fs.writeFileSync(P, s);
  console.log('✅ privacy cláusula 1 → "Clipedia se opera desde Uruguay."');
}

/* Barrido honesto: dónde queda el nombre en TODO el repo (no sólo 3 archivos) */
console.log('\n═══ MENCIONES RESTANTES EN EL REPO ═══');
const SKIP = new Set(['node_modules', '.next', '.git', '.vercel']);
const EXT = /\.(tsx?|jsx?|mjs|md|json|html|svg)$/;
let found = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.test(e.name)) {
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, n) => {
        if (l.includes('Pablo Homrich')) { found++; console.log('  · ' + p.replace(/\\/g, '/') + ':' + (n + 1)); }
      });
    }
  }
})('.');
console.log(found === 0
  ? '  ✅ Ninguna mención en código ni páginas públicas'
  : '  ↑ Si aparece VISION.md u otro doc interno, es a propósito: no se deploya.');

console.log('\n▶️  npm run build');
console.log('   git add app/privacy/page.tsx && git commit -m "privacy sin nombre personal" && git push');