// patch-footer-refunds.mjs — link a /refunds en el footer de PlusPricing
import fs from 'node:fs';
const P = 'components/PlusPricing.tsx';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
if (s.includes("'/refunds'")) { console.log('ℹ️ Ya estaba el link.'); process.exit(0); }
fs.writeFileSync(P + '.bak-refunds', s);

const ANCLA = "['/privacy', t('plus.footer.privacy')]";
if (!s.includes(ANCLA)) { console.error('❌ No ubico el array del footer. NO se tocó nada.'); process.exit(1); }
s = s.split(ANCLA).join(ANCLA + ", ['/refunds', t('refunds.nav')]");

if (!s.includes("['/refunds', t('refunds.nav')]")) { console.error('❌ Falló la inserción. NO se escribió.'); process.exit(1); }
fs.writeFileSync(P, s);
console.log('✅ /refunds agregado al footer de /plus');
console.log('📦 Backup:', P + '.bak-refunds');