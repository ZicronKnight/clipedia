'use client';
import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { openPlusCheckout } from '@/lib/paddle';
import { useI18n } from '@/lib/i18n';

const MAIL = 'hola@clipedia.net';
const PRICE: Record<'mensual' | 'anual', string> = {
  mensual: process.env.NEXT_PUBLIC_PADDLE_PRICE_MONTHLY || '',
  anual: process.env.NEXT_PUBLIC_PADDLE_PRICE_YEARLY || '',
};
const TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';

type Props = {
  plan: 'mensual' | 'anual';
  className?: string;
  children: React.ReactNode;
};

export default function PlusCheckoutButton({ plan, className, children }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<'idle' | 'confirming' | 'done' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  const configured = Boolean(PRICE[plan] && TOKEN);

  // Sin configurar: comportamiento de beta intacto, ningún botón muerto.
  const mailto = `mailto:${MAIL}?subject=${encodeURIComponent(`Quiero Clipedia Plus ${plan} (beta privada)`)}`;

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
        onClose: () => setBusy(false),
      });

      // El acceso NO se decide acá: lo decide el webhook en el servidor.
      // Sólo esperamos a que el estado del servidor diga 'plus'.
      setState('confirming');
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const { data: p } = await supabase.rpc('billing_plan');
        if (p === 'plus') { setState('done'); window.location.reload(); return; }
      }
      setState('idle');
      setMsg(t('plus.checkout.pending'));
    } catch (e: any) {
      setState('error');
      setMsg(String(e?.message || e));
    }
    setBusy(false);
  }, [plan, router, t]);

  if (!configured) {
    return <a href={mailto} className={className}>{children}</a>;
  }

  return (
    <>
      <button type="button" onClick={() => void start()} disabled={busy} className={className}>
        {busy && state !== 'confirming' ? t('plus.checkout.opening') : children}
      </button>
      {state === 'confirming' && (
        <p className="mt-2 text-center text-[10px] font-semibold text-cyan-300">{t('plus.checkout.confirming')}</p>
      )}
      {msg && (
        <p className={`mt-2 text-center text-[10px] leading-4 ${state === 'error' ? 'text-rose-300' : 'text-amber-300'}`}>{msg}</p>
      )}
    </>
  );
}