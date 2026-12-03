import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SECRET = process.env.PADDLE_WEBHOOK_SECRET || '';
const TOLERANCE_S = 300; // 5 min: la tabla billing_events es la defensa real contra replay

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('supabase admin env missing');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** HMAC-SHA256 sobre ts:rawBody, con el secreto tal cual. Timing-safe. */
function verify(rawBody: string, header: string): boolean {
  if (!SECRET || !header) return false;
  const parts = Object.fromEntries(
    header.split(';').map((p) => {
      const i = p.indexOf('=');
      return i < 0 ? ['', ''] : [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    })
  );
  const ts = parts.ts;
  if (!ts) return false;
  const age = Math.abs(Date.now() / 1000 - Number(ts));
  if (!Number.isFinite(age) || age > TOLERANCE_S) return false;

  const expected = crypto.createHmac('sha256', SECRET).update(`${ts}:${rawBody}`, 'utf8').digest('hex');
  // Puede haber varios h1 durante una rotación de secreto.
  const candidates = header.split(';').map((p) => p.trim()).filter((p) => p.startsWith('h1=')).map((p) => p.slice(3));
  const exp = Buffer.from(expected, 'utf8');
  return candidates.some((h) => {
    const got = Buffer.from(h, 'utf8');
    return got.length === exp.length && crypto.timingSafeEqual(got, exp);
  });
}

const planOf = (priceId: string | null): string | null => {
  if (!priceId) return null;
  if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY) return 'anual';
  if (priceId === process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY) return 'mensual';
  return null;
};

export async function POST(req: NextRequest) {
  // 1 · Cuerpo CRUDO: parsear y re-serializar rompe la firma.
  const raw = await req.text();
  const sig = req.headers.get('paddle-signature') || '';

  if (!verify(raw, sig)) {
    console.warn('[paddle] firma inválida');
    return Response.json({ error: 'invalid signature' }, { status: 401 });
  }

  let evt: any;
  try { evt = JSON.parse(raw); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }

  const eventId: string = evt?.event_id || '';
  const eventType: string = evt?.event_type || '';
  const occurredAt: string = evt?.occurred_at || new Date().toISOString();
  if (!eventId) return Response.json({ error: 'no event_id' }, { status: 400 });

  const db = admin();

  // 2 · Idempotencia por event_id (los replays traen otro notification_id).
  const { data: fresh, error: dedupeErr } = await db
    .from('billing_events')
    .insert({ event_id: eventId, event_type: eventType, occurred_at: occurredAt })
    .select('event_id')
    .maybeSingle();
  if (dedupeErr && dedupeErr.code !== '23505') {
    console.error('[paddle] dedupe', dedupeErr.message);
    return Response.json({ error: 'storage' }, { status: 500 });
  }
  if (!fresh) return Response.json({ received: true, duplicate: true });

  try {
    if (eventType === 'customer.created' || eventType === 'customer.updated') {
      const d = evt.data || {};
      const uid = d.custom_data?.user_id ?? null;
      await db.from('billing_customers').upsert({
        paddle_customer_id: d.id, email: d.email ?? null,
        ...(uid ? { user_id: uid } : {}),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'paddle_customer_id' });
      return Response.json({ received: true });
    }

    if (eventType.startsWith('subscription.')) {
      const d = evt.data || {};
      const priceId = d.items?.[0]?.price?.id ?? d.items?.[0]?.price_id ?? null;
      const productId = d.items?.[0]?.price?.product_id ?? null;

      // user_id: custom_data del checkout, o el cliente ya vinculado.
      let uid: string | null = d.custom_data?.user_id ?? null;
      if (!uid && d.customer_id) {
        const { data: c } = await db.from('billing_customers')
          .select('user_id').eq('paddle_customer_id', d.customer_id).maybeSingle();
        uid = c?.user_id ?? null;
      }

      // 3 · Guarda anti-desorden: un evento viejo nunca pisa uno nuevo.
      const { data: prev } = await db.from('billing_subscriptions')
        .select('occurred_at').eq('id', d.id).maybeSingle();
      if (prev?.occurred_at && new Date(prev.occurred_at) > new Date(occurredAt)) {
        console.info('[paddle] evento viejo descartado', eventType, d.id);
        return Response.json({ received: true, stale: true });
      }

      const { error } = await db.from('billing_subscriptions').upsert({
        id: d.id,
        user_id: uid,
        paddle_customer_id: d.customer_id ?? null,
        status: d.status,
        price_id: priceId,
        product_id: productId,
        plan: planOf(priceId),
        currency: d.currency_code ?? null,
        current_period_end: d.current_billing_period?.ends_at ?? null,
        scheduled_change_at: d.scheduled_change?.effective_at ?? null,
        canceled_at: d.canceled_at ?? null,
        occurred_at: occurredAt,
        raw: d,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });
      if (error) throw error;

      if (!uid) console.warn('[paddle] subscription sin user_id — falta customData en el checkout', d.id);
      return Response.json({ received: true });
    }

    // transaction.* y el resto: acknowledged sin efecto.
    return Response.json({ received: true, ignored: eventType });
  } catch (e: any) {
    console.error('[paddle] procesamiento', e?.message);
    // 500 => Paddle reintenta (hasta 60 veces en ~2 días en live).
    return Response.json({ error: 'processing' }, { status: 500 });
  }
}