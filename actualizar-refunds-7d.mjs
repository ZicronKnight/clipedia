// actualizar-refunds-7d.mjs — garantía de 7 días + links cruzados account/terms/refunds
import fs from 'node:fs';
const done = [], fails = [];
const edit = (P, fn) => {
  if (!fs.existsSync(P)) { fails.push('no existe ' + P); return; }
  const before = fs.readFileSync(P, 'utf8');
  const after = fn(before);
  if (after === null) { fails.push('ancla no encontrada en ' + P); return; }
  fs.writeFileSync(P + '.bak-7d', before);
  fs.writeFileSync(P, after);
  done.push(P);
};

/* 1 · 30 → 7 días en los 4 idiomas */
edit('lib/i18n/legal.ts', (s) => {
  let out = s
    .split('30 días').join('7 días')
    .split('30-day').join('7-day')
    .split('30 days').join('7 days')
    .split('30 dias').join('7 dias')
    .split('30 日').join('7 日');
  if (out === s) return null;
  // clave nueva para el link de Términos en /account
  const KEYS = {
    es: ["maintain_error: 'No pudimos reactivarla ahora.',", "  'legal.terms': 'Términos y condiciones',"],
    en: ["maintain_error: 'We could not reactivate it now.',", "  'legal.terms': 'Terms and conditions',"],
    pt: ["maintain_error: 'Não conseguimos reativar agora.',", "  'legal.terms': 'Termos e condições',"],
    ja: ["maintain_error: '現在再有効化できません。',", "  'legal.terms': '利用規約',"],
  };
  for (const [a, b] of Object.values(KEYS)) {
    if (!out.includes(a)) return null;
    out = out.split(a).join(a + '\n' + b);
  }
  return out;
});

/* 2 · Metadata de la página */
edit('app/refunds/page.tsx', (s) => (s.includes('30 días') ? s.split('30 días').join('7 días') : null));

/* 3 · /account: abajo, Términos + Reembolsos */
edit('components/BillingContent.tsx', (s) => {
  const RE = /<p className="mt-6 text-\[11px\] text-slate-500">[\s\S]*?<\/p>/;
  const m = RE.exec(s);
  if (!m || !m[0].includes('href="/refunds"')) return null;
  const NUEVO = `<p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
        <Link href="/terms" className="underline-offset-4 hover:text-slate-300 hover:underline">{t('account.legal.terms')}</Link>
        <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">{t('refunds.eyebrow')}</Link>
      </p>`;
  return s.slice(0, m.index) + NUEVO + s.slice(m.index + m[0].length);
});

/* 4 · /terms: link a Política de reembolsos junto al de Privacidad */
edit('app/terms/page.tsx', (s) => {
  const idx = s.indexOf('href="/privacy"');
  if (idx < 0) return null;
  const openStart = Math.max(s.lastIndexOf('<Link', idx), s.lastIndexOf('<a', idx));
  const openEnd = s.indexOf('>', idx);
  if (openStart < 0 || openEnd < 0) return null;
  const open = s.slice(openStart, openEnd + 1);
  const tag = open.startsWith('<Link') ? 'Link' : 'a';
  const close = s.indexOf('</' + tag + '>', openEnd);
  if (close < 0) return null;
  const cls = 'underline-offset-4 hover:underline';
  const add = tag === 'Link'
    ? `{' · '}<Link href="/refunds" className="${cls}">Política de reembolsos</Link>`
    : ` · <a href="/refunds" className="${cls}">Política de reembolsos</a>`;
  return s.slice(0, close + tag.length + 3) + add + s.slice(close + tag.length + 3);
});

console.log('═══ RESULTADO ═══');
done.forEach((d) => console.log('  ✅ ' + d));
if (fails.length) { console.log('\n═══ REVISAR ═══'); fails.forEach((f) => console.log('  ❌ ' + f)); }
console.log('\n▶️  npm run build');