import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCustomerPortalLink } from '@/lib/freemius';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Genera el link mágico al portal hosted de Freemius.
 * Ahí el cliente cancela, cambia la tarjeta y baja sus facturas.
 * El link se genera en el servidor y caduca: nunca se expone el API key.
 */
export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return NextResponse.json({ error: 'supabase_env' }, { status: 500 });

  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return NextResponse.json({ error: 'no_session' }, { status: 401 });

  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user?.email) return NextResponse.json({ error: 'no_session' }, { status: 401 });

  const link = await getCustomerPortalLink(data.user.email);
  if (!link) return NextResponse.json({ error: 'portal_unavailable' }, { status: 502 });

  return NextResponse.json({ url: link });
}