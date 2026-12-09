'use client';
import React, { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { freemiusCheckoutUrl, freemiusConfigured, freemiusSandbox, type BillingCycle } from '@/lib/freemius-checkout';

const BASE =
  'flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-black transition disabled:opacity-50';

export function FreemiusCheckoutButton({
  cycle,
  className,
  children,
}: {
  cycle: BillingCycle;
  className?: string;
  children?: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const go = async () => {
    if (!freemiusConfigured) { setMsg('Freemius todavía no está configurado.'); return; }
    setBusy(true);
    setMsg(null);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const user = data?.user ?? null;
      if (!user) { window.location.href = '/signup'; return; }
      const url = freemiusCheckoutUrl({ cycle, email: user.email });
      if (!url) { setMsg('No se pudo construir el checkout.'); return; }
      window.location.href = url;
    } catch {
      setMsg('No se pudo abrir el checkout. Reintentá en un momento.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className={className || `${BASE} bg-gradient-to-r from-cyan-400 to-violet-500 text-black shadow-lg shadow-cyan-500/25 hover:brightness-110`}
      >
        {busy ? 'Abriendo checkout…' : children || (cycle === 'annual' ? 'Suscribirme · anual' : 'Suscribirme · mensual')}
      </button>
      {freemiusSandbox && (
        <p className="mt-1.5 text-center text-[10px] font-bold text-amber-300">Modo prueba: no se cobra dinero real</p>
      )}
      {msg && <p className="mt-1.5 text-center text-[11px] text-rose-300">{msg}</p>}
    </div>
  );
}

export function FreemiusPortalButton({ className, children }: { className?: string; children?: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const open = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (!token) { window.location.href = '/signup'; return; }
      const res = await fetch('/api/billing/portal', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.url) {
        setMsg(
          json?.error === 'portal_unavailable'
            ? 'El portal de facturación no está disponible todavía.'
            : 'No se pudo abrir el portal. Escribinos a soporte@clipedia.net.'
        );
        return;
      }
      window.location.href = json.url;
    } catch {
      setMsg('No se pudo abrir el portal. Reintentá en un momento.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={open}
        disabled={busy}
        className={className || `${BASE} border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400 hover:text-cyan-300`}
      >
        {busy ? 'Abriendo…' : children || 'Gestionar facturación y cancelación'}
      </button>
      {msg && <p className="mt-1.5 text-center text-[11px] text-rose-300">{msg}</p>}
    </div>
  );
}