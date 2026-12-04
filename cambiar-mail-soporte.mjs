// cambiar-mail-soporte.mjs — hola@clipedia.net → soporte@clipedia.net en todo el repo
import fs from 'node:fs';
import path from 'node:path';

const FROM = 'hola@clipedia.net';
const TO = 'soporte@clipedia.net';
const SKIP_DIRS = new Set(['node_modules', '.next', '.git', '.vercel']);
const EXT = /\.(tsx?|jsx?|mjs|md|json|html|svg)$/;

let files = 0, total = 0;
const report = [];

(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    if (/\.bak-/.test(e.name)) continue;                 // los backups quedan fieles
    if (e.name === 'cambiar-mail-soporte.mjs') continue; // no pisarse a sí mismo
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (EXT.test(e.name)) {
      const s = fs.readFileSync(p, 'utf8');
      const n = s.split(FROM).length - 1;
      if (n > 0) {
        fs.writeFileSync(p + '.bak-mail', s);
        fs.writeFileSync(p, s.split(FROM).join(TO));
        files++; total += n;
        report.push(p.replace(/\\/g, '/') + '  (' + n + ')');
      }
    }
  }
})('.');

console.log('═══ hola@ → soporte@ ═══');
if (!report.length) console.log('  (ningún archivo contenía hola@clipedia.net)');
report.forEach((r) => console.log('  ✅ ' + r));
console.log('   ' + total + ' ocurrencias en ' + files + ' archivo(s)');

/* Privacy: si pegaste el borrador, queda "Consultas generales" duplicado → se colapsa */
const PV = 'app/privacy/page.tsx';
if (fs.existsSync(PV)) {
  let s = fs.readFileSync(PV, 'utf8');
  const RE = /\s*<li>\s*Consultas generales:[\s\S]*?<\/li>/;
  if (RE.test(s)) {
    fs.writeFileSync(PV + '.bak-mail', s);
    fs.writeFileSync(PV, s.replace(RE, ''));
    console.log('  ✅ privacy: línea de contacto duplicada colapsada');
  }
}

/* Verificación: que no quede ni una */
let left = 0;
(function walk2(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || /\.bak-/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk2(p);
    else if (EXT.test(e.name) && fs.readFileSync(p, 'utf8').includes(FROM)) left++;
  }
})('.');
console.log(left === 0
  ? '\n✅ Cero ocurrencias restantes de hola@clipedia.net'
  : '\n⚠️ Quedan ' + left + ' archivo(s) con hola@ — revisalos a mano');

console.log('\n▶️  npm run build');
console.log('   git add . && git commit -m "Contacto unico: soporte@clipedia.net" && git push');