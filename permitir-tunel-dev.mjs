// permitir-tunel-dev.mjs — autoriza el origen del túnel en el dev server de Next
import fs from 'node:fs';

const CANDIDATOS = ['next.config.ts', 'next.config.mjs', 'next.config.js'];
const P = CANDIDATOS.find((f) => fs.existsSync(f));
if (!P) { console.error('❌ No encontré next.config.{ts,mjs,js}'); process.exit(1); }

let s = fs.readFileSync(P, 'utf8');

if (fs.existsSync('package.json')) {
  try {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    console.log('ℹ️  Next declarado: ' + (pkg.dependencies?.next || pkg.devDependencies?.next || '?'));
  } catch {}
}

if (s.includes('allowedDevOrigins')) {
  if (s.includes('trycloudflare')) { console.log('ℹ️  Ya estaba autorizado. Nada que hacer.'); process.exit(0); }
  console.error('⚠️  allowedDevOrigins ya existe pero sin trycloudflare. Agregá');
  console.error("   '*.trycloudflare.com' a ese array a mano y reiniciá el dev server.");
  process.exit(1);
}

const ANCLAS = [
  'const nextConfig: NextConfig = {',
  'const nextConfig = {',
  'module.exports = {',
  'export default {',
];
const ancla = ANCLAS.find((a) => s.includes(a));
if (!ancla) {
  console.error('❌ No ubico el objeto de configuración. Pegame el contenido de ' + P);
  process.exit(1);
}

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const b0 = bal(s, '{', '}'), p0 = bal(s, '(', ')'), k0 = bal(s, '[', ']');

const INSERT = ancla + `
  // El túnel de Cloudflare llega con otro host; sin esto Next rechaza
  // los endpoints de desarrollo (HMR) y la hidratación puede fallar.
  allowedDevOrigins: ['*.trycloudflare.com'],`;

const out = s.replace(ancla, INSERT);

if (bal(out, '{', '}') !== b0 || bal(out, '(', ')') !== p0 || bal(out, '[', ']') !== k0) {
  console.error('❌ Balance alterado. NO se escribió nada.');
  process.exit(1);
}

fs.writeFileSync(P + '.bak-tunel', s);
fs.writeFileSync(P, out);
console.log('✅ ' + P + ': allowedDevOrigins autoriza *.trycloudflare.com');
console.log('📦 Backup: ' + P + '.bak-tunel');
console.log('\n▶️  Reiniciá el dev server (Ctrl+C y npm run dev). El túnel puede quedar abierto.');