'use client';

declare global { interface Window { Paddle?: any } }

const TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
const SANDBOX = process.env.NEXT_PUBLIC_PADDLE_ENV === 'sandbox';

let ready: Promise<any> | null = null;
let lastError = '';
let onDone: (() => void) | null = null;
let onDismiss: (() => void) | null = null;

export const getPaddleError = () => lastError;

export function loadPaddle(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('client only'));
  if (!TOKEN) return Promise.reject(new Error('Falta NEXT_PUBLIC_PADDLE_CLIENT_TOKEN'));
  if (window.Paddle) return Promise.resolve(window.Paddle);
  if (ready) return ready;

  ready = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    s.async = true;
    s.onload = () => {
      const P = window.Paddle;
      if (!P) { reject(new Error('Paddle.js no expuso global')); return; }
      if (SANDBOX) P.Environment.set('sandbox');
      P.Initialize({
        token: TOKEN,
        eventCallback: (ev: any) => {
          const name = String(ev?.name || ev?.type || '');

          if (name.includes('error')) {
            const d = ev?.data ?? ev?.detail ?? ev;
            lastError =
              d?.errors?.[0]?.detail || d?.errors?.[0]?.code ||
              d?.message || d?.error ||
              (typeof d === 'string' ? d : '') || JSON.stringify(ev ?? {});
            console.error('[Paddle evento]', name, ev);
            return;
          }

          // El pago terminó RECIÉN acá. Antes de este evento no hay nada que confirmar.
          if (name === 'checkout.completed') {
            const f = onDone; onDone = null; onDismiss = null;
            f?.();
            return;
          }
          if (name === 'checkout.closed' || name === 'checkout.updated') {
            if (name === 'checkout.closed') {
              const f = onDismiss; onDismiss = null; onDone = null;
              f?.();
            }
          }
        },
      });
      console.info('[Paddle] entorno:', SANDBOX ? 'sandbox' : 'LIVE', '· token:', TOKEN.slice(0, 8) + '…');
      resolve(P);
    };
    s.onerror = () => { ready = null; reject(new Error('No se pudo cargar Paddle.js')); };
    document.head.appendChild(s);
  });
  return ready;
}

export type CheckoutArgs = {
  priceId: string;
  userId: string;
  email?: string | null;
  onCompleted?: () => void;
  onClosed?: () => void;
};

export async function openPlusCheckout({ priceId, userId, email, onCompleted, onClosed }: CheckoutArgs) {
  const P = await loadPaddle();
  lastError = '';
  onDone = onCompleted ?? null;
  onDismiss = onClosed ?? null;

  const secure = window.location.protocol === 'https:';
  const settings: Record<string, unknown> = { theme: 'dark', displayMode: 'overlay', allowLogout: false };
  if (secure) settings.successUrl = `${window.location.origin}/plus?checkout=done`;

  P.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    customData: { user_id: userId },
    ...(email ? { customer: { email } } : {}),
    settings,
  });
}