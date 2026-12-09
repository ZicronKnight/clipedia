// preflight-produccion.mjs — chequeo final antes de salir de sandbox
import fs from 'node:fs';
import path from 'node:path';

let ok = true;
const si = (m) => console.log('  ✅ ' + m);
const no = (m) => { ok = false; console.log('  ❌ ' + m); };

console.log('═══ ARCHIVOS DEL CIRCUITO ═══');
for (const p of [
  'lib/freemius.ts',
  'lib/freemius-checkout.ts',
  'app/api/webhooks/freemius/route.ts',
  'app/api/billing/portal/route.ts',
  'app/api/billing/fs-sync/route.ts',
  'components/FreemiusPlusButton.tsx',
  'components/PlusCheckoutButton.tsx',
  'components/BillingContent.tsx',
]) {
  fs.existsSync(p) ? si(p) : no('falta ' + p);
}

console.log('\n═══ ENV LOCAL (dev debe seguir en sandbox) ═══');
const env = fs.existsSync('.env.local') ? fs.readFileSync('.env.local', 'utf8') : '';
const val = (k) => {
  const l = env.split(/\r?\n/).find((x) => x.trim().startsWith(k + '='));
  if (!l) return null;
  let v = l.slice(l.indexOf('=') + 1).trim();
  if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) v = v.slice(1, -1);
  return v;
};
val('NEXT_PUBLIC_FREEMIUS_SANDBOX') === 'true'
  ? si('dev en sandbox: podés seguir probando sin cobrar')
  : no('NEXT_PUBLIC_FREEMIUS_SANDBOX debería ser true en .env.local (producción se controla desde Vercel)');
for (const k of ['FREEMIUS_PRODUCT_ID', 'FREEMIUS_PLAN_PLUS_ID', 'FREEMIUS_SECRET_KEY', 'FREEMIUS_API_KEY', 'NEXT_PUBLIC_FREEMIUS_PUBLIC_KEY']) {
  val(k) ? si(k + ' presente') : no('falta ' + k + ' en .env.local');
}
const sk = env.split(/\r?\n/).find((x) => x.trim().startsWith('FREEMIUS_SECRET_KEY=')) || '';
if (/#/.test(sk.slice(sk.indexOf('=') + 1)) && !/['"]/.test(sk.trim().slice(sk.indexOf('=') + 1).trim()[0] || '')) {
  no('FREEMIUS_SECRET_KEY contiene # sin comillas: dotenv la corta');
} else si('secret key bien envuelta');

console.log('\n═══ MENCIONES VIEJAS EN TEXTOS ═══');
let restos = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) {
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => {
        if (/Paddle|Mercado Pago/.test(l) && !/PaddlePlusCheckoutButton|lib\/paddle|NEXT_PUBLIC_PADDLE/.test(l)) {
          restos++;
          console.log('  ⚠️ ' + p.replace(/\\/g, '/') + ':' + (i + 1) + ' | ' + l.trim().slice(0, 110));
        }
      });
    }
  }
})('lib/i18n');
for (const p of ['app/plus/page.tsx', 'app/[locale]/plus/page.tsx']) {
  if (fs.existsSync(p) && /Mercado Pago/.test(fs.readFileSync(p, 'utf8'))) { restos++; console.log('  ⚠️ ' + p + ' aún menciona Mercado Pago'); }
}
restos === 0 ? si('sin menciones a procesadores viejos en textos visibles') : console.log('  (' + restos + ' aviso(s): revisá si son texto visible o código de respaldo)');

console.log('\n═══ SANDBOX HARDCODEADO ═══');
let hard = 0;
(function walk2(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk2(p);
    else if (/\.(ts|tsx)$/.test(e.name) && !p.includes('freemius-checkout')) {
      if (fs.readFileSync(p, 'utf8').includes('sandbox=true')) { hard++; console.log('  ⚠️ ' + p.replace(/\\/g, '/')); }
    }
  }
})('.');
hard === 0 ? si('el sandbox sólo se decide por env var') : no('hay sandbox=true hardcodeado fuera de lib/freemius-checkout.ts');

console.log('\n═══ PEGÁ EN FREEMIUS → WEBHOOKS ═══');
console.log('  URL: https://clipedia.net/api/webhooks/freemius');
console.log('  Eventos: license.created, license.updated, license.extended, license.shortened,');
console.log('           license.cancelled, license.expired, license.plan.changed, license.deleted,');
console.log('           subscription.cancelled, subscription.created, subscription.updated');

console.log('\n═══ VEREDICTO ═══');
console.log(ok ? '  🟢 Todo listo para commitear y deployar.' : '  🔴 Corregí los ❌ antes del push.');