// fix-paddle-error-log.mjs — captura el error real de Paddle sin adivinar la forma del payload
import fs from 'node:fs';
const P = 'lib/paddle.ts';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
let s = fs.readFileSync(P, 'utf8');
fs.writeFileSync(P + '.bak-errlog', s);

const DESDE = `        eventCallback: (ev: any) => {
          const name = ev?.name || '';
          if (String(name).includes('error')) {
            lastError = ev?.data?.errors?.[0]?.detail
              || ev?.data?.message
              || JSON.stringify(ev?.data || {});
            console.error('[Paddle evento]', name, ev?.data);
          }
        },`;

const HASTA = `        eventCallback: (ev: any) => {
          const name = String(ev?.name || ev?.type || '');
          if (name.includes('error')) {
            // Paddle no documenta una forma única para el detalle: se busca en
            // varias y, si ninguna aparece, se guarda el evento entero.
            const d = ev?.data ?? ev?.detail ?? ev;
            lastError =
              d?.errors?.[0]?.detail ||
              d?.errors?.[0]?.code ||
              d?.message ||
              d?.error ||
              (typeof d === 'string' ? d : '') ||
              JSON.stringify(ev ?? {});
            console.error('[Paddle evento]', name, ev);
          }
        },`;

if (!s.includes(DESDE)) {
  console.error('❌ No ubico el eventCallback exacto. NO se tocó nada.');
  console.error('   Pegame el bloque eventCallback de lib/paddle.ts y lo ajusto.');
  process.exit(1);
}
s = s.replace(DESDE, HASTA);

if (!/Environment\.set/.test(s) || !/Initialize\(/.test(s)) {
  console.error('❌ Se perdió Environment.set o Initialize. NO se escribió nada.');
  process.exit(1);
}
fs.writeFileSync(P, s);
console.log('✅ El error de Paddle ahora se captura completo y llega al botón');
console.log('📦 Backup:', P + '.bak-errlog');
console.log('▶️  Ctrl+C y npm run dev');