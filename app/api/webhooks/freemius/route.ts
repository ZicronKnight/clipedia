import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getLicense, getUser, getLicenseCancellation, verifyFreemiusSignature } from '@/lib/freemius';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Freemius sincroniza entitlements por eventos de LICENCIA; la cancelación de la
// renovación llega por eventos de SUSCRIPCIÓN, así que escuchamos ambos.
const LICENSE_EVENTS = new Set([
  'license.created', 'license.updated', 'license.extended', 'license.shortened',
  'license.cancelled', 'license.canceled', 'license.expired', 'license.plan.changed',
]);
const SUBSCRIPTION_EVENTS = new Set([
  'subscription.cancelled', 'subscription.canceled', 'subscription.created', 'subscription.updated',
]);

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function toIso(v: unknown): string | null {
  if (!v || typeof v !== 'string') return null;
  const s = v.includes('T') ? v : v.replace(' ', 'T') + 'Z';
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

async function syncLicense(db: ReturnType<typeof createClient>, licenseId: string) {
  const license = await getLicense(licenseId);
  if (!license) return;
  const canceled = await getLicenseCancellation(licenseId);
  const fsUserId = String(license.user_id || '');
  const fsUser = fsUserId ? await getUser(fsUserId) : null;
  const email = String(fsUser?.email || '').trim();
  if (!email) { console.warn('[Freemius] Licencia sin email de comprador:', licenseId); return; }
  const { data: localUserId } = await db.rpc('fs_user_id_by_email', { p_email: email });
  if (!localUserId) { console.warn('[Freemius] Sin cuenta local para', email); return; }
  await db.from('fs_entitlements').upsert({
    id: licenseId,
    user_id: localUserId,
    fs_license_id: licenseId,
    fs_plan_id: license.plan_id ? String(license.plan_id) : null,
    fs_pricing_id: license.pricing_id ? String(license.pricing_id) : null,
    fs_user_id: fsUserId || null,
    type: license.expiration ? 'subscription' : 'lifetime',
    expiration: toIso(license.expiration),
    is_canceled: canceled,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'fs_license_id' });
}

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get('x-signature');
  if (!verifyFreemiusSignature(raw, signature)) {
    console.warn('[Freemius] Firma inválida: evento descartado.');
    return NextResponse.json({ ok: false }, { status: 200 });
  }
  let payload: any;
  try { payload = JSON.parse(raw); } catch { return NextResponse.json({ ok: false }, { status: 200 }); }
  const type: string = String(payload?.type || '');
  const eventId: string = String(payload?.id || payload?.event_id || '');
  const db = admin();
  if (!db) { console.error('[Freemius] Faltan env de Supabase service role.'); return NextResponse.json({ ok: false }, { status: 200 }); }
  if (eventId) {
    const { data: seen } = await db.from('fs_webhook_events').select('event_id').eq('event_id', eventId).maybeSingle();
    if (seen) return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
  }
  try {
    if (type === 'license.deleted') {
      const licenseId = String(payload?.data?.license_id || payload?.objects?.license?.id || '');
      if (licenseId) await db.from('fs_entitlements').delete().eq('fs_license_id', licenseId);
    } else if (LICENSE_EVENTS.has(type)) {
      const licenseId = String(payload?.objects?.license?.id || payload?.data?.license_id || '');
      if (licenseId) await syncLicense(db, licenseId);
    } else if (SUBSCRIPTION_EVENTS.has(type)) {
      const licenseId = String(
        payload?.objects?.subscription?.license_id || payload?.objects?.license?.id || payload?.data?.license_id || ''
      );
      if (licenseId) await syncLicense(db, licenseId);
    }
    if (eventId) {
      await db.from('fs_webhook_events').upsert({ event_id: eventId, event_type: type }, { onConflict: 'event_id' });
    }
  } catch (err) {
    console.error('[Freemius] Error procesando', type, err);
  }
  return NextResponse.json({ ok: true }, { status: 200 });
}
