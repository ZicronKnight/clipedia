'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { authFormDict } from '@/lib/i18n/auth-form';

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const { locale } = useI18n();
  const A = authFormDict(locale);
  // El español vive en la raíz; los demás idiomas llevan prefijo en la URL.
  const pre = locale === 'es' ? '' : '/' + locale;
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const signup = mode === 'signup';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || pass.length < 6) { setMsg({ ok: false, text: A.errInvalid }); return; }
    setBusy(true); setMsg(null);
    const supabase = createClient();
    try {
      const { error } = signup
        ? await supabase.auth.signUp({ email: email.trim(), password: pass })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
      if (error) setMsg({ ok: false, text: error.message });
      else if (signup) setMsg({ ok: true, text: A.okSignup });
      else { router.push(pre || '/'); router.refresh(); }
    } catch (err: any) {
      setMsg({ ok: false, text: String(err?.message || err) });
    } finally { setBusy(false); }
  };

  return (
    <div className="relative w-full max-w-[400px] overflow-hidden rounded-2xl border-2 border-transparent p-6 shadow-2xl"
      style={{ background: 'linear-gradient(#070f1f,#050a16) padding-box, linear-gradient(135deg,#22d3ee,#8b5cf6,#ec4899) border-box' }}>
      <span className="relative flex h-12 w-12 items-center justify-center"><span className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400/35 to-fuchsia-500/35 blur-md" /><img src="/monogram.png" alt="Clipedia" draggable={false} className="relative h-12 w-12 rounded-xl object-contain" /></span>
      <h1 className="mt-4 text-2xl font-black tracking-tight text-white">
        {signup ? A.titleSignup : A.titleLogin}
      </h1>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">
        {signup ? A.leadSignup : ''}{A.lead}
      </p>
      <form onSubmit={submit} className="mt-5 space-y-3">
        <label className="block">
          <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-400">{A.email}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required
            className="h-11 w-full rounded-xl border border-[#223f63] bg-[#091527] px-3 text-[13px] text-white outline-none transition focus:border-cyan-400" placeholder={A.emailPh} />
        </label>
        <label className="block">
          <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-slate-400">{A.password}</span>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete={signup ? 'new-password' : 'current-password'} required
            className="h-11 w-full rounded-xl border border-[#223f63] bg-[#091527] px-3 text-[13px] text-white outline-none transition focus:border-cyan-400" placeholder={A.passwordPh} />
        </label>
        {msg && (
          <p className={`rounded-xl border px-3 py-2 text-[11.5px] leading-relaxed ${msg.ok ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/35 bg-rose-500/10 text-rose-200'}`}>
            {msg.text}
          </p>
        )}
        <button type="submit" disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500 text-[13px] font-black text-[#04101f] shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:opacity-50">
          {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#04101f] border-t-transparent" />}
          {signup ? A.submitSignup : A.submitLogin}
        </button>
      </form>
      <p className="mt-4 text-center text-[11.5px] text-slate-500">
        {signup ? A.switchToLogin : A.switchToSignup}
        <Link href={signup ? pre + '/login' : pre + '/signup'} className="font-bold text-cyan-300 hover:underline">
          {signup ? A.linkLogin : A.linkSignup}
        </Link>
      </p>
      <p className="mt-3 text-center text-[9.5px] leading-relaxed text-slate-600">
        {A.privacy}
      </p>
    </div>
  );
}
