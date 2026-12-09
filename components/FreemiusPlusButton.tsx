'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { freemiusCheckoutUrl, freemiusSandbox, type BillingCycle } from '@/lib/freemius-checkout';

type Props = { plan: 'mensual' | 'anual'; className?: string; children: React.ReactNode };

const CICLO: Record<Props['plan'], BillingCycle> = { mensual: 'monthly', anual: 'annual' };

export default function FreemiusPlusButton({ plan, className, children }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const abrir = async () => {
    setBusy(true);
    setMsg('');
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const user = data?.user ?? null;
      if (!user) { router.push('/signup'); return; }
      const url = freemiusCheckoutUrl({ cycle: CICLO[plan], email: user.email });
      if (!url) { setMsg('El checkout no está configurado todavía.'); return; }
      window.location.href = url;
    } catch (e) {
      setMsg(String((e as Error)?.message || e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="block">
      <button type="button" onClick={abrir} disabled={busy} className={className}>
        {busy ? 'Abriendo checkout…' : children}
      </button>
      {freemiusSandbox && (
        <span className="mt-1.5 block text-center text-[10px] font-bold text-amber-300">
          Modo prueba: no se cobra dinero real
        </span>
      )}
      {msg && <span className="mt-1.5 block text-center text-[11px] text-rose-300">{msg}</span>}
    </span>
  );
}