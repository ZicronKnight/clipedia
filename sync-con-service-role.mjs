// sync-con-service-role.mjs — fs-sync autentica con anon pero ESCRIBE con service role
import fs from 'node:fs';
import path from 'node:path';

const P = 'app/api/billing/fs-sync/route.ts';
if (!fs.existsSync(P)) { console.error('❌ No existe ' + P); process.exit(1); }
const before = fs.readFileSync(P, 'utf8');
if (before.includes('SUPABASE_SERVICE_ROLE_KEY')) { console.log('ℹ️ Ya usaba service role.'); process.exit(0); }

fs.writeFileSync(P + '.bak-rls', before);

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
  "/**",
  " * Refresca el estado real de las licencias desde Freemius.",
  " * Autentica al usuario con el cliente anon + Bearer token, pero ESCRIBE con",
  " * service role: la policy de fs_entitlements sólo permite SELECT al dueño,",
  " * así un update con token de usuario fallaba en silencio contra RLS.",
  " */",
  "export async function POST(req: Request) {",
  "  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;",
  "  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;",
  "  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;",
  "  if (!url || !anon || !serviceKey) return NextResponse.json({ error: 'env' }, { status: 500 });",
  "",
  "  const header = req.headers.get('authorization') || '';",
  "  const token = header.startsWith('Bearer ') ? header.slice(7) : '';",
  "  if (!token) return NextResponse.json({ error: 'no_session' }, { status: 401 });",
  "",
  "  const authClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });",
  "  const { data: auth, error } = await authClient.auth.getUser(token);",
  "  if (error || !auth?.user) return NextResponse.json({ error: 'no_session' }, { status: 401 });",
  "",
  "  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });",
  "  const { data: rows } = await db",
  "    .from('fs_entitlements')",
  "    .select('fs_license_id, fs_user_id, fs_plan_id, fs_pricing_id')",
  "    .eq('user_id', auth.user.id);",
  "  if (!rows || !rows.length) return NextResponse.json({ ok: true, refreshed: 0 });",
  "",
  "  let refreshed = 0;",
  "  for (const row of rows as { fs_license_id: string; fs_user_id: string | null; fs_plan_id: string | null; fs_pricing_id: string | null }[]) {",
  "    try {",
  "      const lic = await getLicense(row.fs_license_id);",
  "      if (!lic) continue;",
  "      const canceled = await getLicenseCancellation(row.fs_license_id);",
  "      const { error: upErr } = await db",
  "        .from('fs_entitlements')",
  "        .update({",
  "          is_canceled: canceled,",
  "          expiration: toIso(lic.expiration),",
  "          fs_plan_id: lic.plan_id ? String(lic.plan_id) : row.fs_plan_id,",
  "          fs_pricing_id: lic.pricing_id ? String(lic.pricing_id) : row.fs_pricing_id,",
  "          updated_at: new Date().toISOString(),",
  "        })",
  "        .eq('fs_license_id', row.fs_license_id);",
  "      if (upErr) console.error('[fs-sync] update rechazado:', upErr.message);",
  "      else refreshed++;",
  "    } catch { /* una licencia ilegible no bloquea al resto */ }",
  "  }",
  "  return NextResponse.json({ ok: true, refreshed });",
  "}",
  "",
].join('\n');

fs.writeFileSync(P, SRC);
console.log('✅ ' + P + ' reescrito: escribe con service role');
console.log('📦 Backup:', P + '.bak-rls');
console.log('\n▶️  Corré el SQL de la Pieza 1 en Supabase, luego recargá /account.');