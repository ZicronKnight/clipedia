// conectar-ai-footers.mjs — /ai alcanzable desde los pies legales
import fs from 'node:fs';
const done = [], fails = [];
const edit = (P, fn) => {
  if (!fs.existsSync(P)) { fails.push('no existe ' + P); return; }
  const before = fs.readFileSync(P, 'utf8');
  const after = fn(before);
  if (after === null || after === before) { fails.push('sin cambio / ancla no encontrada: ' + P); return; }
  fs.writeFileSync(P + '.bak-ai', before);
  fs.writeFileSync(P, after);
  done.push(P);
};

// labels nuevos en los diccionarios
edit('lib/i18n/terms-dict.ts', (s) => {
  const A = [
    ["account: 'Tu cuenta y cancelación',", "account: 'Tu cuenta y cancelación', ai: 'Uso de IA',"],
    ["account: 'Your account & cancellation',", "account: 'Your account & cancellation', ai: 'AI use',"],
    ["account: 'Sua conta e cancelamento',", "account: 'Sua conta e cancelamento', ai: 'Uso de IA',"],
    ["account: 'アカウントとキャンセル',", "account: 'アカウントとキャンセル', ai: 'AIの利用',"],
  ];
  let out = s;
  for (const [a, b] of A) { if (!out.includes(a)) return null; out = out.split(a).join(b); }
  return out;
});
edit('lib/i18n/privacy-dict.ts', (s) => {
  const A = [
    ["accountFooter: 'Tu cuenta',", "accountFooter: 'Tu cuenta', ai: 'Uso de IA',"],
    ["accountFooter: 'Your account',", "accountFooter: 'Your account', ai: 'AI use',"],
    ["accountFooter: 'Sua conta',", "accountFooter: 'Sua conta', ai: 'Uso de IA',"],
    ["accountFooter: 'アカウント',", "accountFooter: 'アカウント', ai: 'AIの利用',"],
  ];
  let out = s;
  for (const [a, b] of A) { if (!out.includes(a)) return null; out = out.split(a).join(b); }
  return out;
});

// entradas de footer
edit('components/TermsContent.tsx', (s) => {
  const a = "{ href: '/account', label: L.account },";
  if (!s.includes(a)) return null;
  return s.split(a).join(a + "\n        { href: '/ai', label: L.ai },");
});
edit('components/PrivacyContent.tsx', (s) => {
  const a = "{ href: '/account', label: L.accountFooter },";
  if (!s.includes(a)) return null;
  return s.split(a).join(a + "\n        { href: '/ai', label: L.ai },");
});

console.log('═══ RESULTADO ═══');
done.forEach((d) => console.log('  ✅ ' + d));
if (fails.length) { console.log('\n═══ REVISAR ═══'); fails.forEach((f) => console.log('  ❌ ' + f)); }
console.log('\n▶️  npm run build');