// corregir-cancel-freemius.mjs — la cancelación vive en subscription.canceled_at
import fs from 'node:fs';

const hechos = [], fallas = [];
const bal = (x, a, b) => (x.match(new RegExp('\\' + a, 'g')) || []).length - (x.match(new RegExp('\\' + b, 'g')) || []).length;

/* ═══ 1 · Helper en lib/freemius.ts ═══ */
{
  const P = 'lib/freemius.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    let s = fs.readFileSync(P, 'utf8');
    if (s.includes('getLicenseCancellation')) hechos.push(P + ' (ya estaba)');
    else {
      const ANCLA = 'return Number.isFinite(exp) ? Date.now() < exp : false;\n}';
      if (!s.includes(ANCLA)) fallas.push(P + ': no ubico el final de licenseIsActive');
      else {
        fs.writeFileSync(P + '.bak-cancel', s);
        s = s.replace(ANCLA, ANCLA + `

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
}`);
        fs.writeFileSync(P, s);
        hechos.push(P + ' · getLicenseCancellation agregado');
      }
    }
  }
}

/* ═══ 2 · Webhook: también escucha subscription.* y usa la señal correcta ═══ */
{
  const P = 'app/api/webhooks/freemius/route.ts';
  const SRC = [
    "import { NextResponse } from 'next/server';",
    "import { createClient } from '@supabase/supabase-js';",
    "import { getLicense, getUser, getLicenseCancellation, verifyFreemiusSignature } from '@/lib/freemius';",
    "",
    "export const runtime = 'nodejs';",
    "export const dynamic = 'force-dynamic';",
    "",
    "// Freemius sincroniza entitlements por eventos de LICENCIA; la cancelación de la",
    "// renovación llega por eventos de SUSCRIPCIÓN, así que escuchamos ambos.",
    "const LICENSE_EVENTS = new Set([",
    "  'license.created', 'license.updated', 'license.extended', 'license.shortened',",
    "  'license.cancelled', 'license.canceled', 'license.expired', 'license.plan.changed',",
    "]);",
    "const SUBSCRIPTION_EVENTS = new Set([",
    "  'subscription.cancelled', 'subscription.canceled', 'subscription.created', 'subscription.updated',",
    "]);",
    "",
    "function admin() {",
    "  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;",
    "  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;",
    "  if (!url || !key) return null;",
    "  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });",
    "}",
    "",
    "function toIso(v: unknown): string | null {",
    "  if (!v || typeof v !== 'string') return null;",
    "  const s = v.includes('T') ? v : v.replace(' ', 'T') + 'Z';",
    "  const t = Date.parse(s);",
    "  return Number.isFinite(t) ? new Date(t).toISOString() : null;",
    "}",
    "",
    "async function syncLicense(db: ReturnType<typeof createClient>, licenseId: string) {",
    "  const license = await getLicense(licenseId);",
    "  if (!license) return;",
    "  const canceled = await getLicenseCancellation(licenseId);",
    "  const fsUserId = String(license.user_id || '');",
    "  const fsUser = fsUserId ? await getUser(fsUserId) : null;",
    "  const email = String(fsUser?.email || '').trim();",
    "  if (!email) { console.warn('[Freemius] Licencia sin email de comprador:', licenseId); return; }",
    "  const { data: localUserId } = await db.rpc('fs_user_id_by_email', { p_email: email });",
    "  if (!localUserId) { console.warn('[Freemius] Sin cuenta local para', email); return; }",
    "  await db.from('fs_entitlements').upsert({",
    "    id: licenseId,",
    "    user_id: localUserId,",
    "    fs_license_id: licenseId,",
    "    fs_plan_id: license.plan_id ? String(license.plan_id) : null,",
    "    fs_pricing_id: license.pricing_id ? String(license.pricing_id) : null,",
    "    fs_user_id: fsUserId || null,",
    "    type: license.expiration ? 'subscription' : 'lifetime',",
    "    expiration: toIso(license.expiration),",
    "    is_canceled: canceled,",
    "    updated_at: new Date().toISOString(),",
    "  }, { onConflict: 'fs_license_id' });",
    "}",
    "",
    "export async function POST(req: Request) {",
    "  const raw = await req.text();",
    "  const signature = req.headers.get('x-signature');",
    "  if (!verifyFreemiusSignature(raw, signature)) {",
    "    console.warn('[Freemius] Firma inválida: evento descartado.');",
    "    return NextResponse.json({ ok: false }, { status: 200 });",
    "  }",
    "  let payload: any;",
    "  try { payload = JSON.parse(raw); } catch { return NextResponse.json({ ok: false }, { status: 200 }); }",
    "  const type: string = String(payload?.type || '');",
    "  const eventId: string = String(payload?.id || payload?.event_id || '');",
    "  const db = admin();",
    "  if (!db) { console.error('[Freemius] Faltan env de Supabase service role.'); return NextResponse.json({ ok: false }, { status: 200 }); }",
    "  if (eventId) {",
    "    const { data: seen } = await db.from('fs_webhook_events').select('event_id').eq('event_id', eventId).maybeSingle();",
    "    if (seen) return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });",
    "  }",
    "  try {",
    "    if (type === 'license.deleted') {",
    "      const licenseId = String(payload?.data?.license_id || payload?.objects?.license?.id || '');",
    "      if (licenseId) await db.from('fs_entitlements').delete().eq('fs_license_id', licenseId);",
    "    } else if (LICENSE_EVENTS.has(type)) {",
    "      const licenseId = String(payload?.objects?.license?.id || payload?.data?.license_id || '');",
    "      if (licenseId) await syncLicense(db, licenseId);",
    "    } else if (SUBSCRIPTION_EVENTS.has(type)) {",
    "      const licenseId = String(",
    "        payload?.objects?.subscription?.license_id || payload?.objects?.license?.id || payload?.data?.license_id || ''",
    "      );",
    "      if (licenseId) await syncLicense(db, licenseId);",
    "    }",
    "    if (eventId) {",
    "      await db.from('fs_webhook_events').upsert({ event_id: eventId, event_type: type }, { onConflict: 'event_id' });",
    "    }",
    "  } catch (err) {",
    "    console.error('[Freemius] Error procesando', type, err);",
    "  }",
    "  return NextResponse.json({ ok: true }, { status: 200 });",
    "}",
    "",
  ].join('\n');
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    fs.writeFileSync(P + '.bak-cancel', fs.readFileSync(P, 'utf8'));
    fs.writeFileSync(P, SRC);
    hechos.push(P + ' · reescrito (license.* + subscription.*)');
  }
}

/* ═══ 3 · fs-sync: misma señal de cancelación ═══ */
{
  const P = 'app/api/billing/fs-sync/route.ts';
  const SRC = [
    "import { NextResponse } from 'next/server';",
    "import { createClient } from '@supabase/supabase-js';",
    "import { getLicense, getLicenseCancellation } from '@/lib/freemius';",
    "",
    "export const runtime = 'nodejs';",
    "export const dynamic = 'force-dynamic';",
    "",
    "function toIso(v: unknown): string | null {",
    "  if (!v || typeof v !== 'string') return null;",
    "  const s = v.includes('T') ? v : v.replace(' ', 'T') + 'Z';",
    "  const t = Date.parse(s);",
    "  return Number.isFinite(t) ? new Date(t).toISOString() : null;",
    "}",
    "",
    "export async function POST(req: Request) {",
    "  const product = process.env.FREEMIUS_PRODUCT_ID;",
    "  const key = process.env.FREEMIUS_API_KEY;",
    "  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;",
    "  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;",
    "  if (!product || !key || !url || !anon) return NextResponse.json({ error: 'env' }, { status: 500 });",
    "  const header = req.headers.get('authorization') || '';",
    "  const token = header.startsWith('Bearer ') ? header.slice(7) : '';",
    "  if (!token) return NextResponse.json({ error: 'no_session' }, { status: 401 });",
    "  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });",
    "  const { data: auth, error } = await supabase.auth.getUser(token);",
    "  if (error || !auth?.user) return NextResponse.json({ error: 'no_session' }, { status: 401 });",
    "  const { data: rows } = await supabase",
    "    .from('fs_entitlements')",
    "    .select('fs_license_id, fs_user_id, fs_plan_id, fs_pricing_id')",
    "    .eq('user_id', auth.user.id);",
    "  if (!rows || !rows.length) return NextResponse.json({ ok: true, refreshed: 0 });",
    "  let refreshed = 0;",
    "  for (const row of rows as { fs_license_id: string; fs_user_id: string | null; fs_plan_id: string | null; fs_pricing_id: string | null }[]) {",
    "    try {",
    "      const lic = await getLicense(row.fs_license_id);",
    "      if (!lic) continue;",
    "      const canceled = await getLicenseCancellation(row.fs_license_id);",
    "      await supabase.from('fs_entitlements').update({",
    "        is_canceled: canceled,",
    "        expiration: toIso(lic.expiration),",
    "        fs_plan_id: lic.plan_id ? String(lic.plan_id) : row.fs_plan_id,",
    "        fs_pricing_id: lic.pricing_id ? String(lic.pricing_id) : row.fs_pricing_id,",
    "        updated_at: new Date().toISOString(),",
    "      }).eq('fs_license_id', row.fs_license_id);",
    "      refreshed++;",
    "    } catch { /* una licencia ilegible no bloquea al resto */ }",
    "  }",
    "  return NextResponse.json({ ok: true, refreshed });",
    "}",
    "",
  ].join('\n');
  if (!fs.existsSync(P)) {
    fs.mkdirSync('app/api/billing/fs-sync', { recursive: true });
    fs.writeFileSync(P, SRC);
    hechos.push(P + ' · creado');
  } else {
    fs.writeFileSync(P + '.bak-cancel', fs.readFileSync(P, 'utf8'));
    fs.writeFileSync(P, SRC);
    hechos.push(P + ' · reescrito con canceled_at');
  }
}

/* ═══ 4 · BillingContent: mostrar la licencia activa, no la más reciente ═══ */
{
  const P = 'components/BillingContent.tsx';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    const b0 = bal(before, '{', '}'), p0 = bal(before, '(', ')');
    let s = before;
    const cambios = [];

    const A1 = ".select('id,fs_license_id,fs_plan_id,fs_pricing_id,type,expiration,is_canceled,updated_at')";
    const i1 = s.indexOf(A1);
    if (i1 < 0) fallas.push(P + ': no ubico el select de fs_entitlements');
    else {
      const tail = s.indexOf('.maybeSingle(),', i1);
      if (tail < 0) fallas.push(P + ': no ubico el maybeSingle del select fs');
      else {
        s = s.slice(0, i1 + A1.length) + "\n        .order('updated_at', { ascending: false }).limit(8)," + s.slice(tail + '.maybeSingle(),'.length);
        cambios.push('select con order + limit');
      }
    }

    const A2 = 'const f = (fsRes?.data as FsEnt) || null;';
    if (!s.includes(A2)) fallas.push(P + ': no ubico la línea const f =');
    else {
      s = s.replace(A2, [
        'const fsRows = (fsRes?.data as FsEnt[] | null) || [];',
        'const nowMs = Date.now();',
        'const isActiveRow = (r: FsEnt) => !r.is_canceled && (!r.expiration || Date.parse(r.expiration) > nowMs);',
        '// Preferimos una licencia activa; si no hay, la más reciente (cancelada/vencida)',
        '// para que el estado de cancelación sea visible en lugar de quedar tapado.',
        'const f = fsRows.find(isActiveRow) || fsRows[0] || null;',
      ].join('\n    '));
      cambios.push('lógica de selección de licencia activa');
    }

    const problems = [];
    if (bal(s, '{', '}') !== b0) problems.push('llaves desbalanceadas');
    if (bal(s, '(', ')') !== p0) problems.push('paréntesis desbalanceados');

    if (problems.length) fallas.push(P + ': ' + problems.join(', '));
    else if (!cambios.length) hechos.push(P + ' (ya estaba)');
    else {
      fs.writeFileSync(P + '.bak-cancel', before);
      fs.writeFileSync(P, s);
      hechos.push(P + ' · ' + cambios.join(' · '));
    }
  }
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR (nada escrito en esos archivos) ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }
console.log('\n▶️  npm run build');