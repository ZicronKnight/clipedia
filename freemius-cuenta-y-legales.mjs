// freemius-cuenta-y-legales.mjs — /account lee Freemius + los legales nombran al procesador real
import fs from 'node:fs';
import path from 'node:path';

const hechos = [], fallas = [];
const bak = (p, s) => fs.writeFileSync(p + '.bak-fs', s);

/* ═══ 1 · Ruta del portal (sólo si falta y existe el cliente) ═══ */
{
  const P = 'app/api/billing/portal/route.ts';
  if (fs.existsSync(P)) hechos.push(P + ' (ya existía)');
  else if (!fs.existsSync('lib/freemius.ts')) fallas.push('falta lib/freemius.ts: no puedo crear la ruta del portal');
  else {
    fs.mkdirSync(path.dirname(P), { recursive: true });
    fs.writeFileSync(P, [
      "import { NextResponse } from 'next/server';",
      "import { createClient } from '@supabase/supabase-js';",
      "import { getCustomerPortalLink } from '@/lib/freemius';",
      "",
      "export const runtime = 'nodejs';",
      "export const dynamic = 'force-dynamic';",
      "",
      "export async function POST(req: Request) {",
      "  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;",
      "  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;",
      "  if (!url || !anon) return NextResponse.json({ error: 'supabase_env' }, { status: 500 });",
      "  const header = req.headers.get('authorization') || '';",
      "  const token = header.startsWith('Bearer ') ? header.slice(7) : '';",
      "  if (!token) return NextResponse.json({ error: 'no_session' }, { status: 401 });",
      "  const supabase = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });",
      "  const { data, error } = await supabase.auth.getUser(token);",
      "  if (error || !data?.user?.email) return NextResponse.json({ error: 'no_session' }, { status: 401 });",
      "  const link = await getCustomerPortalLink(data.user.email);",
      "  if (!link) return NextResponse.json({ error: 'portal_unavailable' }, { status: 502 });",
      "  return NextResponse.json({ url: link });",
      "}",
      "",
    ].join('\n'));
    hechos.push(P + ' (creada)');
  }
}

/* ═══ 2 · BillingContent: Freemius + Paddle conviviendo ═══ */
{
  const P = 'components/BillingContent.tsx';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    bak(P, fs.readFileSync(P, 'utf8'));
    fs.writeFileSync(P, `'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';

type Sub = {
  id: string; plan: string | null; status: string; price_id: string | null;
  current_period_end: string | null; scheduled_change_at: string | null; updated_at: string;
};

type FsEnt = {
  id: string; fs_license_id: string; fs_plan_id: string | null; fs_pricing_id: string | null;
  type: string; expiration: string | null; is_canceled: boolean; updated_at: string;
};

const STATUS_HUE: Record<string, string> = {
  active: '#34d399', trialing: '#22d3ee', past_due: '#fbbf24', paused: '#fbbf24',
  canceled: '#94a3b8', expired: '#94a3b8',
};

// Textos propios de Freemius: el portal hosted resuelve cancelación, tarjeta y facturas.
const FS_TEXT: Record<string, {
  provider: string; manageTitle: string; manageBody: string; manageBtn: string;
  working: string; portalError: string; expired: string; renewal: string; license: string;
}> = {
  es: {
    provider: 'Freemius', manageTitle: 'Facturación y cancelación',
    manageBody: 'Tu suscripción la gestiona Freemius como comerciante registrado. Desde su portal podés cancelar, cambiar la tarjeta y descargar tus facturas. Si cancelás, mantenés el acceso hasta el final del período pagado.',
    manageBtn: 'Abrir portal de facturación', working: 'Abriendo…',
    portalError: 'No se pudo abrir el portal. Escribinos a soporte@clipedia.net.',
    expired: 'Vencida', renewal: 'Renueva / vence', license: 'Licencia',
  },
  en: {
    provider: 'Freemius', manageTitle: 'Billing and cancellation',
    manageBody: 'Your subscription is handled by Freemius as merchant of record. From their portal you can cancel, change your card and download invoices. If you cancel, you keep access until the end of the paid period.',
    manageBtn: 'Open billing portal', working: 'Opening…',
    portalError: 'Could not open the portal. Write to soporte@clipedia.net.',
    expired: 'Expired', renewal: 'Renews / expires', license: 'License',
  },
  pt: {
    provider: 'Freemius', manageTitle: 'Faturamento e cancelamento',
    manageBody: 'Sua assinatura é gerenciada pela Freemius como merchant of record. No portal você pode cancelar, trocar o cartão e baixar as faturas. Se cancelar, mantém o acesso até o fim do período pago.',
    manageBtn: 'Abrir portal de faturamento', working: 'Abrindo…',
    portalError: 'Não foi possível abrir o portal. Escreva para soporte@clipedia.net.',
    expired: 'Vencida', renewal: 'Renova / vence', license: 'Licença',
  },
  ja: {
    provider: 'Freemius', manageTitle: '請求とキャンセル',
    manageBody: 'サブスクリプションはFreemiusがMerchant of Recordとして管理します。ポータルからキャンセル、カード変更、請求書のダウンロードが可能です。キャンセル後も支払い済み期間の終了まで利用できます。',
    manageBtn: '請求ポータルを開く', working: '開いています…',
    portalError: 'ポータルを開けませんでした。soporte@clipedia.net までご連絡ください。',
    expired: '期限切れ', renewal: '更新 / 期限', license: 'ライセンス',
  },
};

export default function BillingContent() {
  const { t, locale } = useI18n();
  const fsText = FS_TEXT[locale] || FS_TEXT.es;
  const [state, setState] = useState<'loading' | 'anon' | 'nosub' | 'ok'>('loading');
  const [provider, setProvider] = useState<'paddle' | 'freemius'>('paddle');
  const [sub, setSub] = useState<Sub | null>(null);
  const [ent, setEnt] = useState<FsEnt | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<null | 'cancel' | 'maintain' | 'portal'>(null);
  const [note, setNote] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setState('loading'); setNote(null);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setState('anon'); return; }

    const [paddleRes, fsRes] = await Promise.all([
      supabase.from('billing_subscriptions')
        .select('id,plan,status,price_id,current_period_end,scheduled_change_at,updated_at')
        .order('updated_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('fs_entitlements')
        .select('id,fs_license_id,fs_plan_id,fs_pricing_id,type,expiration,is_canceled,updated_at')
        .order('updated_at', { ascending: false }).limit(1).maybeSingle(),
    ]);

    const p = (paddleRes?.data as Sub) || null;
    const f = (fsRes?.data as FsEnt) || null;
    const fActive = !!f && !f.is_canceled && (!f.expiration || new Date(f.expiration).getTime() > Date.now());

    if (fActive) { setEnt(f); setSub(null); setProvider('freemius'); setState('ok'); return; }
    if (p) { setSub(p); setEnt(null); setProvider('paddle'); setState('ok'); return; }
    if (f) { setEnt(f); setSub(null); setProvider('freemius'); setState('ok'); return; }
    setState('nosub');
  }, []);

  useEffect(() => { void load(); }, [load]);

  const call = async (action: 'cancel' | 'maintain') => {
    if (!sub) return;
    setBusy(action); setNote(null);
    try {
      const r = await fetch('/api/billing/cancel', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId: sub.id, action }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.detail || j?.error || String(r.status));
      setNote({ kind: 'ok', text: action === 'cancel' ? t('account.cancel_done') : t('account.maintain_done') });
      setConfirming(false);
      await load();
    } catch (e: any) {
      setNote({ kind: 'err', text: (action === 'cancel' ? t('account.cancel_error') : t('account.maintain_error')) + ' · ' + String(e?.message || '') });
    }
    setBusy(null);
  };

  const openPortal = async () => {
    setBusy('portal'); setNote(null);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) { window.location.href = '/login'; return; }
      const r = await fetch('/api/billing/portal', { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j?.url) throw new Error(j?.error || String(r.status));
      window.location.href = j.url;
    } catch (e: any) {
      setNote({ kind: 'err', text: fsText.portalError + ' · ' + String(e?.message || '') });
    }
    setBusy(null);
  };

  const fmt = (iso: string | null) => iso
    ? new Date(iso).toLocaleDateString(locale === 'ja' ? 'ja-JP' : locale === 'pt' ? 'pt-BR' : locale === 'en' ? 'en-US' : 'es-UY', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  const shell = 'mx-auto max-w-[760px] px-5 py-16 sm:px-7';
  const card = 'rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 p-6 sm:p-8';

  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] py-3 last:border-b-0">
      <span className="text-[11px] uppercase tracking-wider text-slate-500">{label}</span>
      <span className="text-right text-[13px] font-medium text-slate-200">{value}</span>
    </div>
  );

  if (state === 'loading') return <div className={shell}><p className="text-[12px] text-slate-500">{t('account.loading')}</p></div>;

  if (state === 'anon') return (
    <div className={shell}><div className={card}>
      <p className="text-[13px] text-slate-400">{t('account.signin')}</p>
      <Link href="/login" className="mt-4 inline-block rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-[12px] font-bold text-[#04101f]">{t('auth.error.login')}</Link>
    </div></div>
  );

  if (state === 'nosub') return (
    <div className={shell}>
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{t('account.eyebrow')}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white">{t('account.nosub_title')}</h1>
      <div className={card + ' mt-6'}>
        <p className="text-[13px] leading-6 text-slate-400">{t('account.nosub_body')}</p>
        <Link href="/plus" className="mt-4 inline-block rounded-full border border-violet-300/30 bg-violet-400/[0.08] px-5 py-2.5 text-[12px] font-medium text-violet-100">{t('account.nosub_cta')}</Link>
      </div>
    </div>
  );

  const legal = (
    <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
      <Link href="/terms" className="underline-offset-4 hover:text-slate-300 hover:underline">{t('account.legal.terms')}</Link>
      <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">{t('refunds.eyebrow')}</Link>
    </p>
  );

  const head = (
    <>
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{t('account.eyebrow')}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">{t('account.title')}</h1>
      <p className="mt-3 max-w-xl text-[12px] leading-6 text-slate-400">{t('account.subtitle')}</p>
    </>
  );

  /* ── Freemius: el portal hosted gestiona cancelación, tarjeta y facturas ── */
  if (provider === 'freemius' && ent) {
    const expired = !!ent.expiration && new Date(ent.expiration).getTime() <= Date.now();
    const status = ent.is_canceled ? 'canceled' : expired ? 'expired' : 'active';
    const hue = STATUS_HUE[status] || '#94a3b8';
    const statusLabel = status === 'expired' ? fsText.expired : t('account.status.' + status);
    return (
      <div className={shell}>
        {head}
        <div className={card + ' mt-8'}>
          <Row label={t('account.col_plan')} value="Clipedia Plus" />
          <Row label={t('account.col_status')} value={
            <span className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: hue + '1a', color: hue }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: hue }} />
              {statusLabel}
            </span>} />
          <Row label={fsText.renewal} value={fmt(ent.expiration)} />
          <Row label={fsText.license} value={<span className="font-mono text-[11px] text-slate-400">{ent.fs_license_id}</span>} />
          <Row label={t('account.col_started')} value={fmt(ent.updated_at)} />
        </div>

        <div className="mt-4 rounded-[20px] border border-cyan-400/20 bg-cyan-500/[0.03] p-6 sm:p-8">
          <h2 className="text-[13px] font-semibold uppercase tracking-[.14em] text-cyan-300">{fsText.manageTitle}</h2>
          <p className="mt-3 text-[12px] leading-6 text-slate-400">{fsText.manageBody}</p>
          <button type="button" onClick={() => void openPortal()} disabled={busy !== null}
            className="mt-5 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-[12px] font-bold text-[#04101f] transition hover:brightness-110 disabled:opacity-50">
            {busy === 'portal' ? fsText.working : fsText.manageBtn}
          </button>
          <p className="mt-3 text-[11px] text-slate-500">{fsText.provider} · merchant of record</p>
          {note && <p className={'mt-4 text-[11.5px] leading-5 ' + (note.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300')}>{note.text}</p>}
        </div>
        {legal}
      </div>
    );
  }

  /* ── Paddle: flujo original intacto ── */
  if (!sub) return null;
  const hue = STATUS_HUE[sub.status] || '#94a3b8';
  const scheduled = Boolean(sub.scheduled_change_at);

  return (
    <div className={shell}>
      {head}
      <div className={card + ' mt-8'}>
        <Row label={t('account.col_plan')} value={sub.plan ? t('account.plan.' + sub.plan) : 'Clipedia Plus'} />
        <Row label={t('account.col_status')} value={
          <span className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{ background: hue + '1a', color: hue }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: hue }} />
            {t('account.status.' + sub.status)}
          </span>} />
        <Row label={t('account.col_price')} value={sub.plan === 'anual' ? 'USD 39.99 / año' : 'USD 4.99 / mes'} />
        {scheduled
          ? <Row label={t('account.col_next')} value={<span className="text-amber-300">{t('account.scheduled', { date: fmt(sub.scheduled_change_at) })}</span>} />
          : <Row label={t('account.col_next')} value={fmt(sub.current_period_end)} />}
        <Row label={t('account.col_started')} value={fmt(sub.updated_at)} />
      </div>

      <div className="mt-4 rounded-[20px] border border-rose-400/20 bg-rose-500/[0.03] p-6 sm:p-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-[.14em] text-rose-300">{t('account.cancel_title')}</h2>
        <p className="mt-3 text-[12px] leading-6 text-slate-400">{t('account.cancel_body')}</p>

        {!confirming ? (
          <button type="button" onClick={() => setConfirming(true)} disabled={busy !== null}
            className="mt-5 rounded-full border border-rose-400/40 bg-rose-500/[0.08] px-5 py-2.5 text-[12px] font-semibold text-rose-200 transition hover:bg-rose-500/[0.16] disabled:opacity-50">
            {busy === 'maintain' ? t('account.cancel_working') : t('account.cancel_btn')}
          </button>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => void call('cancel')} disabled={busy !== null}
              className="rounded-full bg-rose-500 px-5 py-2.5 text-[12px] font-bold text-white transition hover:bg-rose-400 disabled:opacity-50">
              {busy === 'cancel' ? t('account.cancel_working') : t('account.cancel_confirm')}
            </button>
            <button type="button" onClick={() => setConfirming(false)} disabled={busy !== null}
              className="rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 text-[12px] font-medium text-slate-300 disabled:opacity-50">
              {t('account.cancel_back')}
            </button>
          </div>
        )}

        {scheduled && (
          <button type="button" onClick={() => void call('maintain')} disabled={busy !== null}
            className="mt-3 block text-[11px] font-medium text-cyan-300 underline-offset-4 hover:underline disabled:opacity-50">
            {busy === 'maintain' ? t('account.cancel_working') : t('account.maintain_btn')}
          </button>
        )}

        {note && (
          <p className={'mt-4 text-[11.5px] leading-5 ' + (note.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300')}>{note.text}</p>
        )}
      </div>
      {legal}
    </div>
  );
}
`);
    const chk = fs.readFileSync(P, 'utf8');
    if (chk.includes('fs_entitlements') && chk.includes('openPortal')) hechos.push(P + ' · lee Freemius y Paddle');
    else fallas.push(P + ': verificación falló');
  }
}

/* ═══ 3 · Legales: el procesador nombrado es el que cobra ═══ */
{
  const ID_FIXES = [
    ['ID de cliente en Freemius ({ctm}), ID de suscripción ({sub})', 'ID de licencia en Freemius, ID de plan y de precio'],
    ['Freemius customer ID ({ctm}), subscription ID ({sub})', 'Freemius license ID, plan and pricing ID'],
    ['ID de cliente no Freemius ({ctm}), ID de assinatura ({sub})', 'ID de licença na Freemius, ID do plano e do preço'],
    ['Freemiusの顧客ID({ctm})、サブスクリプションID({sub})', 'FreemiusのライセンスID、プランと価格のID'],
  ];
  for (const p of ['lib/i18n/legal.ts', 'lib/i18n/privacy-dict.ts', 'lib/i18n/terms-dict.ts']) {
    if (!fs.existsSync(p)) { fallas.push('no existe ' + p); continue; }
    const before = fs.readFileSync(p, 'utf8');
    let s = before;
    s = s.split('Paddle.com Market Ltd').join('Freemius, Inc.');
    s = s.split('Paddle.com').join('Freemius');
    s = s.split('Paddle').join('Freemius');
    s = s.split('paddle.com/privacy').join('freemius.com');
    for (const [a, b] of ID_FIXES) s = s.split(a).join(b);
    if (s === before) { hechos.push(p + ' (sin cambios)'); continue; }
    bak(p, before); fs.writeFileSync(p, s);
    hechos.push(p + ' · procesador actualizado');
  }
}

/* ═══ 4 · FAQ de /plus en los 4 idiomas ═══ */
{
  const P = 'lib/i18n/plus.ts';
  if (!fs.existsSync(P)) fallas.push('no existe ' + P);
  else {
    const before = fs.readFileSync(P, 'utf8');
    const A6 = {
      es: 'Tarjetas de crédito y débito, y PayPal. Los pagos los procesa Freemius como comerciante registrado (merchant of record), que también emite la factura y liquida los impuestos de tu país.',
      en: 'Credit and debit cards, and PayPal. Payments are processed by Freemius as merchant of record, which also issues your invoice and settles the taxes due in your country.',
      pt: 'Cartões de crédito e débito, e PayPal. Os pagamentos são processados pela Freemius como merchant of record, que também emite a fatura e liquida os impostos do seu país.',
      ja: 'クレジットカード・デビットカードとPayPal。決済はFreemiusがMerchant of Recordとして処理し、請求書の発行と各国の税の精算も行います。',
    };
    const Q6 = { es: '¿Qué métodos de pago aceptan?', en: 'Which payment methods do you accept?', pt: 'Quais métodos de pagamento vocês aceitam?', ja: 'どの決済方法に対応しますか？' };
    let n = 0;
    const out = before.split(/\r?\n/).map((line) => {
      if (!line.includes("'faq.a6'")) return line;
      const lang = line.includes('¿Qué métodos') ? 'es' : line.includes('Which payment') ? 'en' : line.includes('Quais métodos') ? 'pt' : line.includes('どの決済') ? 'ja' : null;
      if (!lang) return line;
      let l = line.replace(/('faq\.a6':\s*')([^']*)(')/, (m, a, _v, c) => a + A6[lang] + c);
      l = l.replace(/('faq\.q6':\s*')([^']*)(')/, (m, a, _v, c) => a + Q6[lang] + c);
      if (l !== line) n++;
      return l;
    }).join(before.includes('\r\n') ? '\r\n' : '\n');
    if (n) { bak(P, before); fs.writeFileSync(P, out); hechos.push(P + ' · FAQ de pagos en ' + n + ' idiomas'); }
    else fallas.push(P + ': no ubiqué las líneas faq.a6');
  }
}

console.log('═══ APLICADO ═══');
hechos.forEach((h) => console.log('  ✅ ' + h));
if (fallas.length) { console.log('\n═══ REVISAR ═══'); fallas.forEach((f) => console.log('  ❌ ' + f)); }
console.log('\n▶️  npm run build');