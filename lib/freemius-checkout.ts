export type BillingCycle = 'monthly' | 'annual';

const PRODUCT = process.env.NEXT_PUBLIC_FREEMIUS_PRODUCT_ID || '';
const PLAN = process.env.NEXT_PUBLIC_FREEMIUS_PLAN_PLUS_ID || '';
const SANDBOX = process.env.NEXT_PUBLIC_FREEMIUS_SANDBOX === 'true';

export const freemiusConfigured = Boolean(PRODUCT && PLAN);
export const freemiusSandbox = SANDBOX;

/**
 * Checkout hosted de Freemius. Un solo plan (Plus) con dos ciclos:
 * el ciclo viaja como parámetro, no como ID de precio separado.
 * readonly_user evita que el comprador cambie el email de su cuenta.
 */
export function freemiusCheckoutUrl(opts: { cycle: BillingCycle; email?: string | null }): string | null {
  if (!freemiusConfigured) return null;
  const q = new URLSearchParams();
  q.set('billing_cycle', opts.cycle);
  q.set('currency', 'usd');
  q.set('quota', '1');
  if (opts.email) {
    q.set('user_email', opts.email);
    q.set('readonly_user', 'true');
  }
  if (SANDBOX) q.set('sandbox', 'true');
  return `https://checkout.freemius.com/product/${PRODUCT}/plan/${PLAN}/?${q.toString()}`;
}