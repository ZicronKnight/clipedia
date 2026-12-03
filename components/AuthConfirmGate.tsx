'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { createClient } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';

type Phase = 'idle' | 'working' | 'success' | 'recovery' | 'expired' | 'used' | 'crossbrowser' | 'error';

const AUTH_KEYS = [
  'code', 'error', 'error_code', 'error_description', 'type',
  'access_token', 'refresh_token', 'expires_in', 'expires_at',
  'token_type', 'provider_token', 'provider_refresh_token', 'token_hash',
];

const cx = (...p: (string | false | null | undefined)[]) => p.filter(Boolean).join(' ');

export default function AuthConfirmGate() {
  const { t } = useI18n();
  const supabase = createClient();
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

  const succeed = useCallback(async (kind: 'success' | 'recovery') => {
    const { data } = await supabase.auth.getSession();
    setEmail(data.session?.user?.email ?? '');
    setPhase(kind);
  }, [supabase]);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const url = new URL(window.location.href);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const get = (k: string) => url.searchParams.get(k) || hash.get(k) || '';

    const code = get('code');
    const tokenHash = get('token_hash');
    const accessToken = get('access_token');
    const err = get('error');
    const errCode = get('error_code');
    const errDesc = get('error_description');
    const type = get('type');

    if (!code && !tokenHash && !accessToken && !err) return;

    // Diagnóstico visible en consola: qué llegó realmente del servidor de Auth.
    console.info('[AuthConfirmGate]', {
      code: code ? code.slice(0, 12) + '…' : null,
      tokenHash: !!tokenHash, accessToken: !!accessToken,
      error: err || null, error_code: errCode || null, error_description: errDesc || null, type: type || null,
      verifiers: Object.keys(localStorage).filter((k) => /code.verifier|pkce/i.test(k)),
    });

    for (const k of AUTH_KEYS) url.searchParams.delete(k);
    const cleanHash = new URLSearchParams(hash);
    for (const k of AUTH_KEYS) cleanHash.delete(k);
    const rest = cleanHash.toString();
    window.history.replaceState({}, '',
      url.pathname + (url.searchParams.toString() ? '?' + url.searchParams.toString() : '') + (rest ? '#' + rest : ''));

    const kind: 'success' | 'recovery' = type === 'recovery' ? 'recovery' : 'success';

    // Error explícito del servidor: no lo disfrazamos de otra cosa.
    if (err) {
      const blob = (err + ' ' + errCode + ' ' + errDesc).toLowerCase();
      setDetail([err, errCode, errDesc].filter(Boolean).join(' · '));
      if (errCode === 'otp_expired' || blob.includes('expired')) setPhase('expired');
      else if (blob.includes('already') || blob.includes('used') || blob.includes('invalid flow')) setPhase('used');
      else setPhase('error');
      return;
    }

    setPhase('working');

    (async () => {
      // 1 · Sesión primero: detectSessionInUrl de Supabase puede haber resuelto ya.
      const first = await supabase.auth.getSession();
      if (first.data.session) { await succeed(kind); return; }

      // 2 · Canje propio, sólo si nadie lo hizo.
      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else if (tokenHash && type) {
          const { error } = await supabase.auth.verifyOtp({ type: type as any, token_hash: tokenHash });
          if (error) throw error;
        }
        await succeed(kind);
        return;
      } catch (e: any) {
        const msg = String(e?.message || e?.error_description || e || 'unknown');
        console.warn('[AuthConfirmGate] fallo el canje:', msg);

        // 3 · Segunda lectura: puede haber ganado la carrera el cliente de Supabase.
        await new Promise((r) => setTimeout(r, 400));
        const again = await supabase.auth.getSession();
        if (again.data.session) { await succeed(kind); return; }

        setDetail(msg);
        const low = msg.toLowerCase();
        const hasVerifier = Object.keys(localStorage).some((k) => /code.verifier|pkce/i.test(k));

        if (low.includes('code verifier') || low.includes('flow state') || (code && !hasVerifier)) {
          setPhase('crossbrowser');
        } else if (low.includes('expired') || low.includes('otp')) {
          setPhase('expired');
        } else if (low.includes('already') || low.includes('used') || low.includes('invalid')) {
          setPhase('used');
        } else {
          setPhase('error');
        }
      }
    })();
  }, [supabase, succeed]);

  const close = useCallback(() => setPhase('idle'), []);

  const retry = useCallback(async () => {
    setPhase('working');
    const { data } = await supabase.auth.getSession();
    if (data.session) { await succeed('success'); return; }
    setPhase('used');
  }, [supabase, succeed]);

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
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup', email: target,
        options: { emailRedirectTo: window.location.origin + '/' },
      });
      setNote(error ? t('auth.expired.failed') + ' ' + error.message : t('auth.expired.sent'));
    } catch (e: any) {
      setNote(t('auth.expired.failed') + ' ' + String(e?.message || ''));
    }
    setSending(false);
  };

  if (!mounted || phase === 'idle') return null;

  const good = phase === 'success' || phase === 'recovery';
  const accent = good ? '#22d3ee' : phase === 'working' ? '#8b5cf6' : '#fbbf24';
  const canResend = phase === 'expired' || phase === 'used' || phase === 'crossbrowser';

  const titleKey =
    phase === 'recovery' ? 'auth.recovery.title' :
    phase === 'success' ? 'auth.confirm.title' :
    phase === 'expired' ? 'auth.expired.title' :
    phase === 'used' ? 'auth.used.title' :
    phase === 'crossbrowser' ? 'auth.cross.title' : 'auth.diag.title';

  const bodyKey =
    phase === 'recovery' ? 'auth.recovery.body' :
    phase === 'success' ? 'auth.confirm.body' :
    phase === 'expired' ? 'auth.expired.body' :
    phase === 'used' ? 'auth.used.body' :
    phase === 'crossbrowser' ? 'auth.cross.body' : 'auth.error.body';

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
                  : phase === 'crossbrowser'
                    ? <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>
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
                <Link href="/studio" onClick={close} className="block rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-3 text-[13px] font-black text-[#04101f] transition hover:brightness-110">{t('auth.confirm.studio')}</Link>
                <Link href="/" onClick={close} className="block rounded-xl border border-slate-700 bg-slate-900/70 py-2.5 text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">{t('auth.confirm.clips')}</Link>
              </div>
            ) : (
              <>
                {phase === 'crossbrowser' && (
                  <p className="mt-3 rounded-lg border border-amber-400/25 bg-amber-500/[0.07] px-3 py-2 text-[11px] leading-relaxed text-amber-200">{t('auth.cross.hint')}</p>
                )}

                {canResend && (
                  <>
                    <input type="email" value={resendEmail} onChange={(e) => setResendEmail(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') void resend(); }}
                      placeholder={t('auth.expired.placeholder')} autoComplete="email"
                      className="mt-5 w-full rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-2.5 text-[13px] text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400" />
                    <button type="button" onClick={() => void resend()} disabled={sending}
                      className="mt-2.5 w-full rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 py-3 text-[13px] font-black text-[#04101f] transition hover:brightness-110 disabled:opacity-50">
                      {sending ? t('auth.expired.sending') : t('auth.expired.send')}
                    </button>
                  </>
                )}

                <div className="mt-2.5 flex gap-2">
                  <button type="button" onClick={() => void retry()}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-900/70 py-2.5 text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">
                    {t('auth.retry')}
                  </button>
                  <Link href="/login" onClick={close}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-900/70 py-2.5 text-center text-[12px] font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200">
                    {t('auth.error.login')}
                  </Link>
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