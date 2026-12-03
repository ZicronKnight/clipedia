// ocultar-lab.mjs — /debug y /lab-pipeline sólo en desarrollo
import fs from 'node:fs';
const P = ['proxy.ts', 'middleware.ts'].find((f) => fs.existsSync(f));
if (!P) { console.error('❌ No encontré proxy.ts'); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('RUTAS_DE_LAB')) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }

const ANCLA = 'const { pathname } = req.nextUrl;';
if (!s.includes(ANCLA)) { console.error('❌ No ubico el destructuring de pathname. NO se tocó nada.'); process.exit(1); }
fs.writeFileSync(P + '.bak-lab', s);

const BLOQUE = ANCLA + `

  // RUTAS_DE_LAB · sólo en desarrollo; en producción no existen
  if (
    process.env.NODE_ENV === 'production' &&
    (pathname === '/debug' || pathname.startsWith('/debug/') ||
     pathname === '/lab-pipeline' || pathname.startsWith('/lab-pipeline/'))
  ) {
    return new NextResponse('Not found', { status: 404 });
  }`;

s = s.replace(ANCLA, BLOQUE);

const problems = [];
if (!/x-clipedia-locale/.test(s)) problems.push('se perdió el header de idioma');
if (!/export\s+(default\s+)?function\s+proxy/.test(s)) problems.push('se perdió la exportación proxy');
if (!/export\s+const\s+config/.test(s)) problems.push('se perdió el matcher');
if (problems.length) { console.error('❌ ' + problems.join(' · ') + ' — NO se escribió nada.'); process.exit(1); }

fs.writeFileSync(P, s);
console.log('✅ /debug y /lab-pipeline → 404 en producción, intactos en local');
console.log('📦 Backup:', P + '.bak-lab');
console.log('▶️  npm run build  (para confirmar antes de commitear)');