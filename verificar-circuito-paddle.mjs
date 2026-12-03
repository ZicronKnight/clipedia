// verificar-circuito-paddle.mjs — SOLO LECTURA: audita el circuito de pago completo
import fs from 'node:fs';
const ok = [], bad = [];
const read = (p) => fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;

/* 1 · Archivos del circuito */
const ARCHIVOS = [
  ['lib/paddle.ts', 'loader de Paddle.js + openPlusCheckout'],
  ['components/PlusCheckoutButton.tsx', 'botón con fallback a mailto'],
  ['app/api/webhooks/paddle/route.ts', 'receptor de eventos de Paddle'],
];
for (const [p, que] of ARCHIVOS) (fs.existsSync(p) ? ok : bad).push(p + ' — ' + que);

/* 2 · Los 4 CTA de /plus convertidos */
{
  const s = read('components/PlusPricing.tsx');
  if (!s) bad.push('PlusPricing.tsx no existe');
  else {
    const ab = (s.match(/<PlusCheckoutButton/g) || []).length;
    const ci = (s.match(/<\/PlusCheckoutButton>/g) || []).length;
    const huerfanos = (s.match(/<a\s+href=\{ctaHref\(/g) || []).length;
    (ab === 4 && ci === 4 ? ok : bad).push('CTA convertidos: ' + ab + ' abre / ' + ci + ' cierra (esperado 4/4)');
    (huerfanos === 0 ? ok : bad).push(huerfanos === 0 ? 'sin <a href={ctaHref}> huérfanos' : huerfanos + ' CTA siguen como <a>');
    (/import PlusCheckoutButton/.test(s) ? ok : bad).push('import de PlusCheckoutButton');
  }
}

/* 3 · Integridad del webhook (acá se juega la plata) */
{
  const s = read('app/api/webhooks/paddle/route.ts');
  if (!s) bad.push('webhook: no se puede auditar (archivo ausente)');
  else {
    const iTxt = s.indexOf('req.text()');
    const iVer = s.search(/verify\(/);
    const iDb = s.search(/\.from\(['"]billing_/);
    (iTxt >= 0 ? ok : bad).push('webhook lee cuerpo CRUDO con req.text()');
    (/req\.json\(\)/.test(s) ? bad : ok).push('webhook no usa req.json() (rompería la firma)');
    (/timingSafeEqual/.test(s) ? ok : bad).push('comparación timing-safe de la firma');
    (/createHmac\('sha256'/.test(s) ? ok : bad).push('HMAC-SHA256');
    (iVer >= 0 && iDb >= 0 && iVer < iDb ? ok : bad).push('verifica firma ANTES de escribir en la DB');
    (/billing_events/.test(s) ? ok : bad).push('dedupe por event_id (tabla billing_events)');
    (/occurred_at/.test(s) ? ok : bad).push('guarda anti-eventos-viejos (occurred_at)');
    (/custom_data\?\.user_id/.test(s) ? ok : bad).push('lee custom_data.user_id');
    (/PADDLE_WEBHOOK_SECRET/.test(s) && !/NEXT_PUBLIC_PADDLE_WEBHOOK_SECRET/.test(s) ? ok : bad)
      .push('el secreto NO es NEXT_PUBLIC (correcto)');
    const mezcla = /process\.env\.PADDLE_PRICE_/.test(s);
    (mezcla ? bad : ok).push(mezcla ? 'webhook usa PADDLE_PRICE_* viejo (debe ser NEXT_PUBLIC_)' : 'nombres de env de precios alineados');
  }
}

/* 4 · Claves de UI del checkout en los 4 idiomas */
{
  const s = read('lib/i18n/plus.ts');
  if (!s) bad.push('lib/i18n/plus.ts no existe');
  else {
    const n = (s.match(/'checkout\.(opening|confirming|pending)'/g) || []).length;
    (n === 12 ? ok : bad).push('claves checkout.*: ' + n + '/12 (3 × 4 idiomas)');
  }
}

/* 5 · Env vars locales (sólo presencia, nunca el valor) */
{
  const REQUERIDAS = [
    'NEXT_PUBLIC_PADDLE_CLIENT_TOKEN',
    'NEXT_PUBLIC_PADDLE_PRICE_MONTHLY',
    'NEXT_PUBLIC_PADDLE_PRICE_YEARLY',
    'NEXT_PUBLIC_PADDLE_ENV',
    'PADDLE_WEBHOOK_SECRET',
    'SUPABASE_SERVICE_ROLE_KEY',
  ];
  const local = read('.env.local') || '';
  const faltan = REQUERIDAS.filter((k) => !new RegExp('^\\s*' + k + '\\s*=\\s*\\S', 'm').test(local));
  if (!local) bad.push('.env.local no existe — no puedo chequear las vars locales');
  else (faltan.length ? bad : ok).push(faltan.length ? 'faltan en .env.local: ' + faltan.join(', ') : 'las 6 env vars están en .env.local');
}

console.log('═══ CIRCUITO DE PAGO ═══');
ok.forEach((x) => console.log('  ✅ ' + x));
if (bad.length) {
  console.log('\n═══ FALTA / REVISAR ═══');
  bad.forEach((x) => console.log('  ❌ ' + x));
} else {
  console.log('\n✅ Código completo. Falta confirmar las tablas en Supabase (Pieza 2).');
}
console.log('\n⚠️  Este script no puede ver Vercel ni Supabase. Las NEXT_PUBLIC_* se');
console.log('   inlinean en BUILD: si las cargaste después del deploy, redeploy sin caché.');