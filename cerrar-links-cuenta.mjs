// cerrar-links-cuenta.mjs — tile "Tu plan" → /account + mapa del footer legal
import fs from 'node:fs';
import path from 'node:path';

/* ── 1 · SiteHeader: la entrada del array que hoy va a /plus ── */
{
  const P = 'components/SiteHeader.tsx';
  let s = fs.readFileSync(P, 'utf8');
  fs.writeFileSync(P + '.bak-tile', s);

  const antes = (s.match(/href:\s*'\/plus'/g) || []).length;
  const RE = /\{\s*href:\s*'\/plus',\s*t:\s*isPlus/;
  if (!RE.test(s)) { console.error('❌ No ubico la entrada del tile. NO se tocó nada.'); process.exit(1); }

  s = s.replace(RE, (m) => m.replace("href: '/plus'", "href: '/account'"));

  const despues = (s.match(/href:\s*'\/plus'/g) || []).length;
  const problems = [];
  if (despues !== antes - 1) problems.push('cambió la cantidad de href: /plus esperada');
  if (!/href:\s*'\/account',\s*t:\s*isPlus/.test(s)) problems.push('el tile no quedó apuntando a /account');
  if ((s.match(/href="\/plus"/g) || []).length === 0 && antes === 1) problems.push('se tocó el Plus del nav');
  if (problems.length) {
    console.error('❌ NO se escribió nada:'); problems.forEach((p) => console.error('   · ' + p));
    process.exit(1);
  }
  fs.writeFileSync(P, s);
  console.log('✅ Tile "Tu plan" del menú de usuario → /account');
  console.log('   (el Plus del nav y los demás links quedaron intactos)');
}

/* ── 2 · Mapa: ¿dónde vive el link de Privacidad? ── */
console.log('\n═══ ¿DÓNDE ESTÁ /privacy? ═══');
const hits = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) {
      const txt = fs.readFileSync(p, 'utf8');
      txt.split(/\r?\n/).forEach((l, n) => {
        if (/['"]\/privacy['"]|footer\.privacy|nav\.privacy/.test(l)) {
          hits.push({ p: p.replace(/\\/g, '/'), n: n + 1, l: l.trim().slice(0, 120) });
        }
      });
    }
  }
})('.');

if (!hits.length) {
  console.log('  (ningún archivo referencia /privacy — el footer legal no existe aún)');
} else {
  const archivos = [...new Set(hits.map((h) => h.p))];
  for (const a of archivos) {
    const txt = fs.readFileSync(a, 'utf8');
    console.log('\n  📄 ' + a);
    console.log('     cliente: ' + (txt.includes("'use client'") ? 'sí' : 'no (server)') +
                ' · useI18n: ' + (txt.includes('useI18n') ? 'sí' : 'no'));
    hits.filter((h) => h.p === a).forEach((h) => console.log('     ' + h.n + ' | ' + h.l));
  }
}
console.log('\n▶️  npm run build  (el tile ya puede probarse)');
console.log('   Pegame este mapa y cierro el link Términos→Reembolsos en el archivo correcto,');
console.log('   con label traducido si ese archivo es cliente, o estático si es server.');