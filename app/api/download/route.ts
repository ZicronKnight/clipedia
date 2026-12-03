import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Política vigente (la misma que publica /plus):
//   720p  → libre e ilimitado con cuenta
//   1080p → 3 por día con cuenta gratis, ilimitado con Plus
//   4K    → exclusivo Plus
const FREE_HD_PER_DAY = 5;

function utcDayStart() {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
}

/**
 * Consume una descarga 1080p del día. La RPC consume_quota bloquea la fila
 * (FOR UPDATE), así dos pestañas no pueden gastar el mismo cupo. Si la RPC
 * todavía no existe en el proyecto, caemos a contar el ledger `downloads`
 * (no atómico, pero mantiene el límite y no rompe la descarga).
 */
async function consumeHd(supabase: any, userId: string) {
  try {
    const { data, error } = await supabase.rpc('consume_quota', { p_kind: 'download', p_amount: 1 });
    if (!error && data) {
      const d = data as any;
      if (d.allowed) return { allowed: true, used: Number(d.used) || 0, source: 'rpc' as const };
      return { allowed: false, used: Number(d.used) || FREE_HD_PER_DAY, source: 'rpc' as const };
    }
  } catch { /* la RPC no está disponible: seguimos al fallback */ }

  const { count } = await supabase
    .from('downloads')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('quality', '1080p')
    .gte('created_at', utcDayStart().toISOString());
  const used = count ?? 0;
  return { allowed: used < FREE_HD_PER_DAY, used, source: 'ledger' as const };
}

export async function POST(req: Request) {
  try {
    const { clipId, quality } = await req.json();
    if (!['720p', '1080p', '4k'].includes(quality)) {
      return NextResponse.json({ error: 'bad-quality' }, { status: 400 });
    }

    const authHeader = req.headers.get('authorization') || '';
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'auth' }, { status: 401 });

    const isPlus =
      process.env.BETA_PLUS_UNLOCK === 'true' ||
      !!(await (async () => {
        const { data: sub } = await supabase
          .from('subscriptions')
          .select('plan,status')
          .eq('user_id', user.id)
          .single();
        return sub && sub.plan === 'plus' && sub.status === 'active';
      })());

    // Sólo el 4K sigue siendo exclusivo de Plus.
    if (quality === '4k' && !isPlus) {
      return NextResponse.json({ error: 'plus' }, { status: 403 });
    }

    const { data: clip } = await supabase
      .from('clips')
      .select('free_path, hd_path, uhd_path')
      .eq('id', clipId)
      .single();
    if (!clip) return NextResponse.json({ error: 'not-found' }, { status: 404 });

    const raw = quality === '720p' ? clip.free_path : quality === '1080p' ? clip.hd_path : clip.uhd_path;
    if (!raw) return NextResponse.json({ error: 'missing' }, { status: 404 });
    const key = raw.startsWith('r2:') ? raw.slice(3) : raw;

    // Firmamos ANTES de gastar cuota: si R2 falla, el usuario no pierde su cupo.
    const s3 = new S3Client({
      region: 'auto',
      endpoint: process.env.R2_ENDPOINT,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    });
    const url = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }),
      { expiresIn: 300 }
    );

    let quota: { used: number; limit: number; left: number } | null = null;
    if (!isPlus && quality === '1080p') {
      const gate = await consumeHd(supabase, user.id);
      if (!gate.allowed) {
        return NextResponse.json(
          { error: 'quota', quota: { used: gate.used, limit: FREE_HD_PER_DAY, left: 0 } },
          { status: 403 }
        );
      }
      const used = gate.source === 'rpc' ? gate.used : gate.used + 1;
      quota = { used, limit: FREE_HD_PER_DAY, left: Math.max(0, FREE_HD_PER_DAY - used) };
    }

    // Ledger histórico. Un fallo acá no bloquea la descarga ya autorizada.
    const { error: insErr } = await supabase
      .from('downloads')
      .insert({ user_id: user.id, clip_id: clipId, quality });
    if (insErr) console.warn('[download] no se pudo registrar en el ledger:', insErr.message);

    return NextResponse.json({ url, quota });
  } catch (e) {
    console.error('[download]', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}