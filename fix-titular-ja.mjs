// fix-titular-ja.mjs — titulares sin caracteres huérfanos (JA corta entre cualquier glyph)
import fs from 'node:fs';

const P = 'app/globals.css';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');

const MARK = '/* clipedia: titulares balanceados */';
if (s.includes(MARK)) { console.log('ℹ️ Ya estaba aplicado.'); process.exit(0); }

fs.writeFileSync(P + '.bak-ja', s);

const RULE = `
${MARK}
/* JA (y CJK en general) puede cortar entre cualquier carácter: sin balance,
   un solo glyph queda huérfano en la última línea. balance reparte las líneas
   de forma pareja y elimina widows en los cuatro idiomas. */
h1 {
  text-wrap: balance;
}
`;

s = s.replace(/\s*$/, '\n') + RULE;
fs.writeFileSync(P, s);

const check = fs.readFileSync(P, 'utf8');
if (!check.includes('text-wrap: balance')) { console.error('❌ La regla no quedó. Revisá ' + P); process.exit(1); }
console.log('✅ h1 con text-wrap: balance en app/globals.css');
console.log('📦 Backup:', P + '.bak-ja');
console.log('\n▶️  npm run build');
console.log('   Mirá /ja: el titular queda en dos líneas parejas, sin "す" suelto.');
console.log('   git add app/globals.css && git commit -m "Titulares balanceados: sin glyph huerfano en JA" && git push');