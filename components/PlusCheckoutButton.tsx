'use client';
import React, { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { openPlusCheckout, getPaddleError } from '@/lib/paddle';
import FreemiusPlusButton from '@/components/FreemiusPlusButton';
import { freemiusConfigured } from '@/lib/freemius-checkout';
import { useI18n } from '@/lib/i18n';

const MAIL = 'soporte@clipedia.net';
const PRICE: Record<'mensual' | 'anual', string> = {
  mensual: process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY || '',
  anual: process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY || '',
};
const TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';

type Props = { plan: 'mensual' | 'anual'; className?: string; children: React.ReactNode };

function PaddlePlusCheckoutButton({ plan, className, children }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<'idle' | 'confirming' | 'error'>('idle');
  const [msg, setMsg] = useState('');
  const confirming = useRef(false);

  const configured = Boolean(PRICE[plan] && TOKEN);
  const mailto = `mailto:${MAIL}?subject=${encodeURIComponent(`Quiero Clipedia Plus ${plan} (beta privada)`)}`;

  // Sólo corre cuando Paddle avisó checkout.completed. El acceso lo decide el servidor.
  const confirmPayment = useCallback(async () => {
    confirming.current = true;
    setState('confirming');
    const supabase = createClient();
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      const { data } = await supabase.rpc('billing_plan');
      if (data === 'plus') { window.location.reload(); return; }
    }
    confirming.current = false;
    setState('idle');
    setBusy(false);
    setMsg(t('plus.checkout.pending'));
  }, [t]);

  const start = useCallback(async () => {
    setBusy(true); setMsg(''); setState('idle');
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) { router.push('/signup?next=/plus'); return; }

      await openPlusCheckout({
        priceId: PRICE[plan],
        userId: user.id,
        email: user.email,
        onCompleted: () => { void confirmPayment(); },
        onClosed: () => { if (!confirming.current) setBusy(false); },
      });
    } catch (e: any) {
      setState('error');
      setMsg(getPaddleError() || String(e?.message || e));
      setBusy(false);
    }
  }, [plan, router, confirmPayment]);

  if (!configured) return <a href={mailto} className={className}>{children}</a>;

  return (
    <>
      <button type="button" onClick={() => void start()} disabled={busy} className={className}>
        {state === 'confirming' ? t('plus.checkout.confirming')
          : busy ? t('plus.checkout.opening')
          : children}
      </button>
      {msg && (
        <p className={`mt-2 text-center text-[10px] leading-4 ${state === 'error' ? 'text-rose-300' : 'text-amber-300'}`}>{msg}</p>
      )}
    </>
  );
}

/**
 * Punto de entrada único del checkout de Plus.
 * Con Freemius configurado abre Freemius; si no, sigue el flujo de Paddle intacto.
 * La firma de props no cambia, así que ningún caller necesita modificarse.
 */
export default function PlusCheckoutButton(props: Props) {
  if (freemiusConfigured) return <FreemiusPlusButton {...props} />;
  return <PaddlePlusCheckoutButton {...props} />;
}
