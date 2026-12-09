import crypto from 'node:crypto';

const API = 'https://api.freemius.com/v1';

export const FS_PRODUCT_ID = process.env.FREEMIUS_PRODUCT_ID || '';
export const FS_PUBLIC_KEY = process.env.FREEMIUS_PUBLIC_KEY || '';
const FS_SECRET_KEY = process.env.FREEMIUS_SECRET_KEY || '';
const FS_API_KEY = process.env.FREEMIUS_API_KEY || '';

export type FsLicense = {
  id: string;
  plan_id: string | null;
  pricing_id: string | null;
  user_id: string | null;
  product_id: string;
  quota: number | null;
  expiration: string | null;
  is_canceled: boolean;
  is_block_features: boolean | null;
  created: string | null;
  updated: string | null;
};

export type FsUser = {
  id: string;
  email: string;
  first: string | null;
  last: string | null;
};

export type FsSubscription = {
  id: string;
  license_id: string | null;
  plan_id: string | null;
  pricing_id: string | null;
  billing_cycle: number | null;
  currency: string | null;
  total_gross: number | null;
  next_payment: string | null;
  is_active: boolean | null;
  canceled_at: string | null;
};

function authHeaders(): HeadersInit {
  return {
    Authorization: `Bearer ${FS_API_KEY}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

async function fsRequest<T>(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body?: unknown
): Promise<T | null> {
  if (!FS_PRODUCT_ID || !FS_API_KEY) {
    console.error('[Freemius] Faltan FREEMIUS_PRODUCT_ID o FREEMIUS_API_KEY');
    return null;
  }
  try {
    const res = await fetch(`${API}/products/${FS_PRODUCT_ID}${path}`, {
      method,
      headers: authHeaders(),
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[Freemius] ${method} ${path} → HTTP ${res.status}`, detail.slice(0, 400));
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`[Freemius] ${method} ${path} falló:`, err);
    return null;
  }
}

/** Licencia completa: es la fuente de verdad del entitlement en Freemius. */
export function getLicense(licenseId: string) {
  return fsRequest<FsLicense>('GET', `/licenses/${encodeURIComponent(licenseId)}.json`);
}

export function getUser(userId: string) {
  return fsRequest<FsUser>('GET', `/users/${encodeURIComponent(userId)}.json`);
}

export function getLatestSubscription(licenseId: string) {
  return fsRequest<FsSubscription>('GET', `/licenses/${encodeURIComponent(licenseId)}/subscription.json`);
}

/** Cancela la suscripción de una licencia (el acceso sigue hasta expiration). */
export function cancelLicenseSubscription(licenseId: string) {
  return fsRequest<unknown>('DELETE', `/licenses/${encodeURIComponent(licenseId)}/subscription.json`);
}

/** Link mágico al portal hosted: ahí el cliente cancela, cambia tarjeta y baja facturas. */
export async function getCustomerPortalLink(email: string): Promise<string | null> {
  const out = await fsRequest<{ link?: string }>('POST', '/portal/login.json', { email });
  return out?.link ?? null;
}

/** Link de checkout para upgrade / cambio de método de pago sobre una licencia existente. */
export async function getLicenseCheckoutLink(
  licenseId: string,
  opts: { plan_id?: string; billing_cycle?: 'monthly' | 'annual' | 'lifetime'; quota?: number; currency?: string; is_payment_method_update?: boolean }
): Promise<string | null> {
  const out = await fsRequest<{ url?: string }>(
    'POST',
    `/licenses/${encodeURIComponent(licenseId)}/checkout/link.json`,
    { quota: 1, currency: 'usd', ...opts }
  );
  return out?.url ?? null;
}

/**
 * Verificación de webhook: HMAC-SHA256 del body CRUDO con el secret key del producto,
 * comparado en tiempo constante contra el header x-signature.
 * Nunca uses el body re-serializado: cambia el hash.
 */
export function verifyFreemiusSignature(rawBody: string, signature: string | null): boolean {
  if (!FS_SECRET_KEY || !signature) return false;
  const expected = crypto.createHmac('sha256', FS_SECRET_KEY).update(rawBody, 'utf8').digest('hex');
  if (expected.length !== signature.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(signature, 'hex'));
  } catch {
    return false;
  }
}

/** Una licencia da acceso si no está cancelada y no venció (null = sin vencimiento). */
export function licenseIsActive(lic: Pick<FsLicense, 'is_canceled' | 'expiration'>): boolean {
  if (lic.is_canceled) return false;
  if (!lic.expiration) return true;
  const exp = Date.parse(lic.expiration.includes('T') ? lic.expiration : lic.expiration.replace(' ', 'T') + 'Z');
  return Number.isFinite(exp) ? Date.now() < exp : false;
}

/**
 * La cancelación real vive en la SUSCRIPCIÓN (canceled_at), no en la licencia:
 * Freemius devuelve license.is_canceled = null incluso con la renovación cancelada.
 * Una licencia cancelada pero sin vencer sigue dando acceso hasta expiration.
 */
export async function getLicenseCancellation(licenseId: string): Promise<boolean> {
  const lic = await getLicense(licenseId);
  if (!lic) return false;
  if (lic.is_canceled === true || (lic.is_canceled as unknown as number) === 1) return true;
  const sub = await getLatestSubscription(licenseId);
  if (!sub) return false;
  return Boolean(sub.canceled_at);
}