'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { createClient } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';

type Phase = 'idle' | 'working' | 'success' | 'recovery' | 'expired' | 'used' | 'error';

const AUTH_KEYS = [
  'code', 'error', 'error_code', 'error_description', 'type', 'token_hash',
  'access_token', 'refresh_token', 'expires_in', 'expires_at',
  'token_type', 'provider_token', 'provider_refresh_token',
];

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

export default function AuthConfirmGate() {
  const { t, locale } = useI18n();
  const pre = locale === 'es' ? '' : '/' + locale;
  const sbRef = useRef<ReturnType<typeof createClient> | null>(null);
  if (!sbRef.current) sbRef.current = createClient();
  const supabase = sbRef.current;

  const ran = useRef(false);
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [email, setEmail] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState('');
  const [detail, setDetail] = useState('');
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const url = new URL(window.location.href);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const get = (k: string) => url.searchParams.get(k) || hash.get(k) || '';

    const tokenHash = get('token_hash');
    const code = get('code');
    const accessToken = get('access_token');
    const err = get('error');
    const errCode = get('error_code');
    const errDesc = get('error_description');
    const type = get('type') || 'email';

    if (!tokenHash && !code && !accessToken && !err) return;

    console.info('[AuthConfirmGate]', { tokenHash: !!tokenHash, code: !!code, accessToken: !!accessToken, err, errCode, type });

    let settled = false;
    let sub: { unsubscribe: () => void } | null = null;
    let timer: number | undefined;

    // La URL se limpia RECIÉN al resolver, nunca antes: el cliente de Supabase
    // necesita leerla para canjear el code por su cuenta.
    const cleanup = () => {
      const u = new URL(window.location.href);
      const h = new URLSearchParams(u.hash.replace(/^#/, ''));
      for (const k of AUTH_KEYS) { u.searchParams.delete(k); h.delete(k); }
      const rest = h.toString();
      window.history.replaceState({}, '',
        u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + (rest ? '#' + rest : ''));
      sub?.unsubscribe();
      if (timer) window.clearTimeout(timer);
    };

    const finish = (p: Phase, mail?: string) => {
      if (settled) return;
      settled = true;
      if (mail !== undefined) setEmail(mail);
      setPhase(p);
      cleanup();
    };

    const fail = (msg: string) => {
      if (settled) return;
      const low = msg.toLowerCase();
      setDetail(msg);
      if (low.includes('expired') || low.includes('otp_expired')) finish('expired');
      else if (low.includes('already') || low.includes('used') || low.includes('confirmed')) finish('used');
      else finish('error');
    };

    if (err) { fail([err, errCode, errDesc].filter(Boolean).join(' · ')); return; }

    setPhase('working');
    const kind: Phase = type === 'recovery' ? 'recovery' : 'success';

    const readSession = async () => {
      const { data } = await supabase.auth.getSession();
      return data.session?.user?.email ?? '';
    };

    /* ── token_hash: sin PKCE, funciona en cualquier navegador ── */
    if (tokenHash) {
      (async () => {
        const { error } = await supabase.auth.verifyOtp({ type: type as any, token_hash: tokenHash });
        if (error) {
          const { data } = await supabase.auth.getSession();
          if (data.session) finish(kind, data.session.user?.email ?? '');
          else fail(error.message);
          return;
        }
        finish(kind, await readSession());
      })();
      return () => { settled = true; cleanup(); };
    }

    /* ── code (PKCE): deja trabajar al cliente de Supabase y esperá ── */
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) finish(kind, session.user?.email ?? '');
    });
    sub = data.subscription;

    const started = Date.now();
    const tick = async () => {
      if (settled) return;
      const { data: s } = await supabase.auth.getSession();
      if (s.session) { finish(kind, s.session.user?.email ?? ''); return; }

      if (Date.now() - started < 3500) { timer = window.setTimeout(tick, 250); return; }

      // Nadie lo canjeó en 3.5s: un único intento propio, sin carrera.
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) { finish(kind, await readSession()); return; }
        const again = await supabase.auth.getSession();
        if (again.session) { finish(kind, again.session.user?.email ?? ''); return; }
        fail(error.message);
      } else {
        finish(kind, await readSession());
      }
    };
    tick();

    return () => { settled = true; sub?.unsubscribe(); if (timer) window.clearTimeout(timer); };
  }, [supabase]);

  const close = useCallback(() => setPhase('idle'), []);

  const retry = useCallback(async () => {
    setPhase('working');
    const { data } = await supabase.auth.getSession();
    if (data.session) { setEmail(data.session.user?.email ?? ''); setPhase('success'); }
    else setPhase('used');
  }, [supabase]);

  useEffect(() => {
    if (phase === 'idle' || phase === 'working') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [phase, close]);

  const resend = async () => {
    const target = resendEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) { setNote(t('auth.expired.invalid')); return; }
    setSending(true); setNote('');
    const { error } = await supabase.auth.resend({
      type: 'signup', email: target,
      options: { emailRedirectTo: window.location.origin + pre + '/auth/confirm' },
    });
    if (error) setNote(t('auth.expired.failed') + ' · ' + error.message);
    else setNote(t('auth.expired.sent'));
    setSending(false);
  };

  if (!mounted || phase === 'idle') return null;

  const good = phase === 'success' || phase === 'recovery';
  const accent = good ? '#22d3ee' : phase === 'working' ? '#8b5cf6' : '#fbbf24';
  const titleKey =
    phase === 'recovery' ? 'auth.recovery.title' :
    phase === 'success' ? 'auth.confirm.title' :
    phase === 'expired' ? 'auth.expired.title' :
    phase === 'used' ? 'auth.used.title' : 'auth.diag.title';
  const bodyKey =
    phase === 'recovery' ? 'auth.recovery.body' :
    phase === 'success' ? 'auth.confirm.body' :
    phase === 'expired' ? 'auth.expired.body' :
    phase === 'used' ? 'auth.used.body' : 'auth.error.body';

  const card = (
    <>
      <style>{`
        @keyframes acIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
        @keyframes acDraw{to{stroke-dashoffset:0}}
        @keyframes acRing{0%{transform:scale(.7);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1);opacity:1}}
        @keyframes acSpin{to{transform:rotate(360deg)}}
      `}</style>
      <div className="fixed inset-0 z-[400] bg-black/80 backdrop-blur-md" onClick={phase === 'working' ? undefined : close} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-live="polite" onClick={(e) => e.stopPropagation()}
        className="fixed left-1/2 top-1/2 z-[401] max-h-[92dvh] w-[min(94vw,27rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] border-2 border-transparent p-6 text-center shadow-2xl sm:p-8"
        style={{ background: 'linear-gradient(#080f1e,#050a14) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#ec4899) border-box', animation: 'acIn 260ms cubic-bezier(.16,1,.3,1)' }}>

        {phase !== 'working' && (
          <button type="button" onClick={close} aria-label={t('auth.confirm.close')}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-[13px] font-black text-slate-400 transition hover:border-rose-400 hover:text-rose-300">✕</button>
        )}

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center">
          {phase === 'working' ? (
            <span className="h-12 w-12 rounded-full border-[3px] border-violet-400 border-t-transparent" style={{ animation: 'acSpin .8s linear infinite' }} />
          ) : (
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full"
              style={{ background: accent + '1f', boxShadow: '0 0 40px ' + accent + '55', animation: 'acRing 420ms cubic-bezier(.16,1,.3,1) both' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10">
                {good
                  ? <path d="m4 12.5 5.5 5.5L20 6.5" style={{ strokeDasharray: 30, strokeDashoffset: 30, animation: 'acDraw 520ms 160ms cubic-bezier(.16,1,.3,1) forwards' }} />
                  : <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>}
              </svg>
            </span>
          )}
        </div>

        {phase === 'working' ? (
          <p className="text-[14px] font-bold text-slate-300">{t('auth.confirm.working')}</p>
        ) : (
          <>
            <h2 className="text-[21px] font-black tracking-tight text-white">{t(titleKey)}</h2>
            <p className="mx-auto mt-2.5 max-w-[22rem] text-[12.5px] leading-relaxed text-slate-400">{t(bodyKey)}</p>

            {good && email && (
              <>
                <p className="mt-3 text-[11.5px] font-semibold text-cyan-300">{t('auth.confirm.session')}</p>
                <p className="mt-2 truncate rounded-lg border border-slate-700/70 bg-slate-900/60 px-3 py-2 font-mono text-[11px] text-slate-300">
                  {t('auth.confirm.signedAs')} {email}
                </p>
              </>
            )}

            {good ? (
              <div className="mt-6 space-y-2">
                <Link href={pre + '/studio'} onClick={close} className="block rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-3 text-[13px] font-black text-[#04101f] transition hover:brightness-110">{t('auth.confirm.studio')}</Link>
                <Link href={pre || '/'} onClick={close} className="block rounded-xl border border-slate-700 bg-slate-900/70 py-2.5 text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">{t('auth.confirm.clips')}</Link>
              </div>
            ) : (
              <>
                <input type="email" value={resendEmail} onChange={(e) => setResendEmail(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') void resend(); }}
                  placeholder={t('auth.expired.placeholder')} autoComplete="email"
                  className="mt-5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-[13px] text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400" />
                <button type="button" onClick={() => void resend()} disabled={sending}
                  className="mt-2.5 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-3 text-[13px] font-black text-[#04101f] transition hover:brightness-110 disabled:opacity-50">
                  {sending ? t('auth.expired.sending') : t('auth.expired.send')}
                </button>

                <div className="mt-2.5 flex gap-2">
                  <button type="button" onClick={() => void retry()}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-900/70 py-2.5 text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">{t('auth.retry')}</button>
                  <Link href={pre + '/login'} onClick={close}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-900/70 py-2.5 text-center text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">{t('auth.error.login')}</Link>
                </div>

                {note && <p className={cx('mt-3 text-[11.5px] font-semibold', note.startsWith('✓') ? 'text-emerald-300' : 'text-amber-300')}>{note}</p>}

                {detail && (
                  <div className="mt-4 text-left">
                    <button type="button" onClick={() => setShowDetail((v) => !v)}
                      className="text-[10px] font-bold uppercase tracking-wider text-slate-500 transition hover:text-slate-300">
                      {showDetail ? '▾' : '▸'} {t('auth.detail')}
                    </button>
                    {showDetail && (
                      <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-black/50 p-2.5 font-mono text-[10px] leading-relaxed text-slate-400">{detail}</pre>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </>
  );

  return createPortal(card, document.body);
}