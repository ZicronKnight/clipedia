// merge-legal-dict.mjs — suma namespaces refunds + account a los 4 idiomas
import fs from 'node:fs';
const P = 'lib/i18n/dictionaries.ts';
if (!fs.existsSync(P) || !fs.existsSync('lib/i18n/legal.ts')) { console.error('❌ Faltan archivos'); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes('LEGAL_DICTS')) { console.log('ℹ️ Ya estaba fusionado.'); process.exit(0); }
fs.writeFileSync(P + '.bak-legal', s);

const imports = [...s.matchAll(/^import[^\r\n]*$/gm)];
const last = imports[imports.length - 1];
const at = last ? last.index + last[0].length : 0;
s = s.slice(0, at) + "\nimport { LEGAL_DICTS } from './legal';" + s.slice(at);

for (const l of ['es', 'en', 'pt', 'ja']) {
  const re = new RegExp('(' + l + ':\\s*\\{[^}]*?)(\\s*\\})');
  if (!re.test(s)) { console.error('❌ No ubico DICTS.' + l + '. NO se tocó nada.'); process.exit(1); }
  s = s.replace(re, '$1, refunds: LEGAL_DICTS.' + l + '.refunds, account: LEGAL_DICTS.' + l + '.account$2');
}
if (!s.includes('account: LEGAL_DICTS.ja.account')) { console.error('❌ Fusión incompleta. NO se escribió.'); process.exit(1); }
fs.writeFileSync(P, s);
console.log('✅ namespaces refunds + account en es/en/pt/ja');
console.log('📦 Backup:', P + '.bak-legal');