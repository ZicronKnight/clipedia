// conectar-checkout-plus.mjs — los 4 CTA de /plus pasan al checkout de Paddle
import fs from 'node:fs';
const done = [], fails = [];

for (const f of ['components/PlusCheckoutButton.tsx', 'lib/paddle.ts']) {
  if (!fs.existsSync(f)) fails.push('falta ' + f);
}
if (fails.length) { console.error('❌ ' + fails.join(' · ')); process.exit(1); }

/* 1 · Claves de UI del checkout en los 4 idiomas */
{
  const P = 'lib/i18n/plus.ts';
  if (!fs.existsSync(P)) fails.push('falta lib/i18n/plus.ts');
  else {
    let d = fs.readFileSync(P, 'utf8');
    if (d.includes('checkout.opening')) done.push('claves checkout (ya estaban)');
    else {
      fs.writeFileSync(P + '.bak-checkout', d);
      const ADD = {
        es: { opening: 'Abriendo el pago…', confirming: 'Confirmando tu pago…', pending: 'El pago se está procesando. Recargá la página en un minuto.' },
        en: { opening: 'Opening checkout…', confirming: 'Confirming your payment…', pending: 'Your payment is processing. Reload the page in a minute.' },
        pt: { opening: 'Abrindo o pagamento…', confirming: 'Confirmando seu pagamento…', pending: 'Seu pagamento está sendo processado. Recarregue a página em um minuto.' },
        ja: { opening: '決済を開いています…', confirming: 'お支払いを確認しています…', pending: '決済を処理中です。1 分後にページを再読み込みしてください。' },
      };
      const esc = (v) => String(v).replace(/'/g, "\\'");
      for (const lang of ['es', 'en', 'pt', 'ja']) {
        const re = new RegExp('(const ' + lang + ': Flat = \\{[\\s\\S]*?)(\\n\\};)');
        const m = re.exec(d);
        if (!m) { fails.push('bloque ' + lang + ' de plus.ts'); continue; }
        const lines = Object.entries(ADD[lang]).map(([k, v]) => "  'checkout." + k + "': '" + esc(v) + "',").join('\n');
        d = d.slice(0, m.index) + m[1] + '\n' + lines + m[2] + d.slice(m.index + m[0].length);
      }
      if (!fails.length) { fs.writeFileSync(P, d); done.push('claves checkout en 4 idiomas'); }
    }
  }
}

/* 2 · Los <a href={ctaHref(...)}> → <PlusCheckoutButton> */
{
  const P = 'components/PlusPricing.tsx';
  if (!fs.existsSync(P)) fails.push('falta PlusPricing.tsx');
  else {
    let s = fs.readFileSync(P, 'utf8');
    fs.writeFileSync(P + '.bak-checkout', s);

    if (s.includes('PlusCheckoutButton')) done.push('CTA ya conectados');
    else {
      const hits = [];
      const re = /<a\s+href=\{ctaHref\('(mensual|anual)'\)\}/g;
      let m;
      while ((m = re.exec(s))) hits.push({ at: m.index, plan: m[1], openLen: m[0].length });

      if (!hits.length) fails.push('no ubico ningún <a href={ctaHref(...)}>');
      else {
        // de atrás hacia adelante para no invalidar índices
        for (let k = hits.length - 1; k >= 0; k--) {
          const h = hits[k];
          const tagEnd = s.indexOf('>', h.at);
          const close = s.indexOf('</a>', tagEnd);
          if (tagEnd < 0 || close < 0) { fails.push('CTA #' + (k + 1) + ' sin cierre'); continue; }
          const open = s.slice(h.at, tagEnd + 1).replace(h.openLen, '<PlusCheckoutButton plan="' + h.plan + '"');
          s = s.slice(0, h.at) + open + s.slice(tagEnd + 1, close) + '</PlusCheckoutButton>' + s.slice(close + 4);
        }
        const imports = [...s.matchAll(/^import[^\r\n]*$/gm)];
        const last = imports[imports.length - 1];
        const at = last ? last.index + last[0].length : 0;
        s = s.slice(0, at) + "\nimport PlusCheckoutButton from '@/components/PlusCheckoutButton';" + s.slice(at);
        done.push(hits.length + ' CTA conectados');
      }
    }

    const problems = [];
    if ((s.match(/<PlusCheckoutButton/g) || []).length !== (s.match(/<\/PlusCheckoutButton>/g) || []).length) problems.push('tags desbalanceados');
    if (/ctaHref\('(mensual|anual)'\)\}/.test(s) && /<a\s+href=\{ctaHref/.test(s)) problems.push('quedó algún <a> sin convertir');
    if (problems.length) fails.push(...problems);
    else fs.writeFileSync(P, s);
  }
}

/* 3 · El webhook lee los mismos nombres de env que el cliente */
{
  const P = 'app/api/webhooks/paddle/route.ts';
  if (!fs.existsSync(P)) done.push('webhook (todavía no creado)');
  else {
    let s = fs.readFileSync(P, 'utf8');
    const before = s;
    s = s.split('process.env.PADDLE_PRICE_YEARLY').join('process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY');
    s = s.split('process.env.PADDLE_PRICE_MONTHLY').join('process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY');
    if (s !== before) { fs.writeFileSync(P, s); done.push('webhook usa los env NEXT_PUBLIC de precios'); }
  }
}

if (fails.length) {
  console.error('❌ Problemas:'); fails.forEach((f) => console.error('   · ' + f));
  if (!done.length) process.exit(1);
}
console.log('✅ Aplicado:'); done.forEach((d) => console.log('   · ' + d));
console.log('\n▶️  npm run build');