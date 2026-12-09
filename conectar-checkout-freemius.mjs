// conectar-checkout-freemius.mjs — el botón de Plus elige procesador sin cambiar a sus callers
import fs from 'node:fs';
import path from 'node:path';

const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;
const hechos = [], fallas = [];

/* 1 · PlusCheckoutButton: Paddle queda intacto como respaldo */
{
  const P = 'components/PlusCheckoutButton.tsx';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    if (before.includes('FreemiusPlusButton')) hechos.push(P + ' (ya estaba)');
    else {
      const ANCLA = 'export default function PlusCheckoutButton({ plan, className, children }: Props) {';
      const IMP = "import { openPlusCheckout, getPaddleError } from '@/lib/paddle';";
      if (!before.includes(ANCLA)) fallas.push(P + ': no ubico la firma del componente');
      else if (!before.includes(IMP)) fallas.push(P + ': no ubico el import de paddle');
      else {
        const b0 = bal(before, '{', '}'), p0 = bal(before, '(', ')');
        let s = before.replace(IMP, IMP + "\nimport FreemiusPlusButton from '@/components/FreemiusPlusButton';\nimport { freemiusConfigured } from '@/lib/freemius-checkout';");
        s = s.replace(ANCLA, 'function PaddlePlusCheckoutButton({ plan, className, children }: Props) {');
        s = s.replace(/\s*$/, '\n') + `
/**
 * Punto de entrada único del checkout de Plus.
 * Con Freemius configurado abre Freemius; si no, sigue el flujo de Paddle intacto.
 * La firma de props no cambia, así que ningún caller necesita modificarse.
 */
export default function PlusCheckoutButton(props: Props) {
  if (freemiusConfigured) return <FreemiusPlusButton {...props} />;
  return <PaddlePlusCheckoutButton {...props} />;
}
`;
        if (bal(s, '{', '}') !== b0 || bal(s, '(', ')') !== p0) fallas.push(P + ': balance alterado');
        else {
          fs.writeFileSync(P + '.bak-freemius', before);
          fs.writeFileSync(P, s);
          hechos.push(P + ' · Freemius primero, Paddle de respaldo');
        }
      }
    }
  }
}

/* 2 · La respuesta de "métodos de pago" ya no puede nombrar otro procesador */
{
  const VIEJO = 'tarjetas y métodos locales vía Mercado Pago, y tarjetas internacionales vía Paddle';
  const NUEVO = 'tarjetas y PayPal a través de Freemius, nuestro comerciante registrado (merchant of record)';
  for (const P of ['app/plus/page.tsx', 'app/[locale]/plus/page.tsx']) {
    if (!fs.existsSync(P)) { fallas.push('no existe ' + P); continue; }
    const before = fs.readFileSync(P, 'utf8');
    if (!before.includes(VIEJO)) { fallas.push(P + ': no ubico la frase de métodos de pago'); continue; }
    fs.writeFileSync(P + '.bak-freemius', before);
    fs.writeFileSync(P, before.split(VIEJO).join(NUEVO));
    hechos.push(P + ' · métodos de pago actualizados');
  }
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }

/* 3 · Lo que falta para el siguiente paso: la cuenta y los diccionarios */
console.log('\n═══ components/BillingContent.tsx (completo) ═══');
if (fs.existsSync('components/BillingContent.tsx')) console.log(fs.readFileSync('components/BillingContent.tsx', 'utf8'));

console.log('\n═══ Menciones de procesador en lib/i18n ═══');
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(e.name) || /\.bak/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name)) {
      fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => {
        if (/Mercado Pago|Paddle/i.test(l)) console.log('  ' + p.replace(/\\/g, '/') + ':' + (i + 1) + ' | ' + l.trim().slice(0, 150));
      });
    }
  }
})('lib/i18n');

console.log('\n▶️  npm run build');