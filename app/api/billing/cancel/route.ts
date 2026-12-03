import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SANDBOX = process.env.NEXT_PUBLIC_PADDLE_ENV === 'sandbox';
const PADDLE_API = SANDBOX ? 'https://sandbox-api.paddle.com' : 'https://api.paddle.com';

function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('supabase admin env missing');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function POST(req: NextRequest) {
  const supabase = admin();
  const { data: auth } = await supabase.auth.getUser();
  const uid = auth?.user?.id;
  if (!uid) return Response.json({ error: 'auth' }, { status: 401 });

  let body: { subscriptionId?: string; action?: 'cancel' | 'maintain' };
  try { body = await req.json(); } catch { return Response.json({ error: 'bad json' }, { status: 400 }); }
  const { subscriptionId, action } = body;
  if (!subscriptionId || (action !== 'cancel' && action !== 'maintain'))
    return Response.json({ error: 'bad payload' }, { status: 400 });

  // Sólo el dueño puede tocar su suscripción.
  const { data: row, error: readErr } = await supabase
    .from('billing_subscriptions').select('*').eq('id', subscriptionId).maybeSingle();
  if (readErr) return Response.json({ error: 'db' }, { status: 500 });
  if (!row || row.user_id !== uid) return Response.json({ error: 'not found' }, { status: 404 });

  const apiKey = process.env.PADDLE_API_KEY;
  if (!apiKey) return Response.json({ error: 'PADDLE_API_KEY missing' }, { status: 500 });

  const patch: any = action === 'cancel'
    ? { scheduled_change: { action: 'cancel', effective_at: row.current_period_end || new Date().toISOString() } }
    : { scheduled_change: null };

  const res = await fetch(`${PADDLE_API}/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error('[billing/cancel] Paddle', res.status, txt);
    return Response.json({ error: 'paddle', status: res.status, detail: txt.slice(0, 400) }, { status: 502 });
  }

  // Actualización optimista; el webhook subscription.updated confirma después.
  await supabase.from('billing_subscriptions')
    .update(action === 'cancel'
      ? { scheduled_change_at: row.current_period_end || new Date().toISOString(), updated_at: new Date().toISOString() }
      : { scheduled_change_at: null, updated_at: new Date().toISOString() })
    .eq('id', subscriptionId);

  return Response.json({ ok: true, action });
}