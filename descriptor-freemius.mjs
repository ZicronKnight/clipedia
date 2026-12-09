// descriptor-freemius.mjs — el resumen de tarjeta promete lo que Freemius realmente muestra
import fs from 'node:fs';
import path from 'node:path';

const P = 'components/LegalRich.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
const before = fs.readFileSync(P, 'utf8');

const VIEJO = "descriptor: 'PAYPAL *PADDLE.NET'";
const NUEVO = "descriptor: 'FREEMIUS* CLIPEDIA STUDIO'";

if (before.includes(NUEVO)) {
  console.log('ℹ️  El descriptor ya estaba actualizado.');
} else if (!before.includes(VIEJO)) {
  const m = before.match(/descriptor:\s*'[^']*'/);
  console.error('❌ No ubico el descriptor esperado. Encontré: ' + (m ? m[0] : '(nada)'));
  process.exit(1);
} else {
  fs.writeFileSync(P + '.bak-descriptor', before);
  fs.writeFileSync(P, before.split(VIEJO).join(NUEVO));
  console.log('✅ descriptor → FREEMIUS* CLIPEDIA STUDIO');
  console.log('📦 Backup: ' + P + '.bak-descriptor');
}

/* Dónde se usa el token, para agregar la aclaración del fallback con precisión */
console.log('\n═══ USOS DE {descriptor} ═══');
let n = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) {
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => {
        if (l.includes('{descriptor}')) {
          n++;
          console.log('\n--- ' + p.replace(/\\/g, '/') + ':' + (i + 1) + ' ---');
          console.log(l.trim());
        }
      });
    }
  }
})('.');
if (!n) console.log('  (ninguno: el token no se está usando en los textos)');

console.log('\n▶️  npm run build');