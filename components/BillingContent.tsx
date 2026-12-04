'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';

type Sub = {
  id: string; plan: string | null; status: string; price_id: string | null;
  current_period_end: string | null; scheduled_change_at: string | null; updated_at: string;
};

const STATUS_HUE: Record<string, string> = {
  active: '#34d399', trialing: '#22d3ee', past_due: '#fbbf24', paused: '#fbbf24', canceled: '#94a3b8',
};

export default function BillingContent() {
  const { t, locale } = useI18n();
  const [state, setState] = useState<'loading' | 'anon' | 'nosub' | 'ok'>('loading');
  const [sub, setSub] = useState<Sub | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<null | 'cancel' | 'maintain'>(null);
  const [note, setNote] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setState('loading'); setNote(null);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setState('anon'); return; }
    const { data } = await supabase.from('billing_subscriptions')
      .select('id,plan,status,price_id,current_period_end,scheduled_change_at,updated_at')
      .order('updated_at', { ascending: false }).limit(1).maybeSingle();
    if (!data) { setState('nosub'); return; }
    setSub(data as Sub); setState('ok');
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

  const fmt = (iso: string | null) => iso
    ? new Date(iso).toLocaleDateString(locale === 'ja' ? 'ja-JP' : locale === 'pt' ? 'pt-BR' : locale === 'en' ? 'en-US' : 'es-UY', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—';

  const shell = 'mx-auto max-w-[760px] px-5 py-16 sm:px-7';
  const card = 'rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 p-6 sm:p-8';

  if (state === 'loading') return <div className={shell}><p className="text-[12px] text-slate-500">{t('account.loading')}</p></div>;

  if (state === 'anon') return (
    <div className={shell}><div className={card}>
      <p className="text-[13px] text-slate-400">{t('account.signin')}</p>
      <Link href="/login" className="mt-4 inline-block rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-[12px] font-bold text-[#04101f]">{t('auth.error.login')}</Link>
    </div></div>
  );

  if (state === 'nosub' || !sub) return (
    <div className={shell}>
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{t('account.eyebrow')}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white">{t('account.nosub_title')}</h1>
      <div className={card + ' mt-6'}>
        <p className="text-[13px] leading-6 text-slate-400">{t('account.nosub_body')}</p>
        <Link href="/plus" className="mt-4 inline-block rounded-full border border-violet-300/30 bg-violet-400/[0.08] px-5 py-2.5 text-[12px] font-medium text-violet-100">{t('account.nosub_cta')}</Link>
      </div>
    </div>
  );

  const hue = STATUS_HUE[sub.status] || '#94a3b8';
  const scheduled = Boolean(sub.scheduled_change_at);

  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] py-3 last:border-b-0">
      <span className="text-[11px] uppercase tracking-wider text-slate-500">{label}</span>
      <span className="text-right text-[13px] font-medium text-slate-200">{value}</span>
    </div>
  );

  return (
    <div className={shell}>
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{t('account.eyebrow')}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">{t('account.title')}</h1>
      <p className="mt-3 max-w-xl text-[12px] leading-6 text-slate-400">{t('account.subtitle')}</p>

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
          <p className={`mt-4 text-[11.5px] leading-5 ${note.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300'}`}>{note.text}</p>
        )}
      </div>

      <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
        <Link href="/terms" className="underline-offset-4 hover:text-slate-300 hover:underline">{t('account.legal.terms')}</Link>
        <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">{t('refunds.eyebrow')}</Link>
      </p>
    </div>
  );
}