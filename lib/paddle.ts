'use client';

declare global { interface Window { Paddle?: any } }

const TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
const SANDBOX = process.env.NEXT_PUBLIC_PADDLE_ENV === 'sandbox';

let ready: Promise<any> | null = null;
let lastError = '';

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
      // Environment.set SIEMPRE antes de Initialize.
      if (SANDBOX) P.Environment.set('sandbox');
      P.Initialize({
        token: TOKEN,
        eventCallback: (ev: any) => {
          const name = ev?.name || '';
          if (String(name).includes('error')) {
            lastError = ev?.data?.errors?.[0]?.detail
              || ev?.data?.message
              || JSON.stringify(ev?.data || {});
            console.error('[Paddle evento]', name, ev?.data);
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
  onClose?: () => void;
};

export async function openPlusCheckout({ priceId, userId, email, onClose }: CheckoutArgs) {
  const P = await loadPaddle();
  lastError = '';

  // successUrl sólo en HTTPS: Paddle rechaza orígenes insegos como localhost.
  const secure = window.location.protocol === 'https:';
  const settings: Record<string, unknown> = { theme: 'dark', displayMode: 'overlay', allowLogout: false };
  if (secure) settings.successUrl = `${window.location.origin}/plus?checkout=done`;

  P.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    customData: { user_id: userId },
    ...(email ? { customer: { email } } : {}),
    settings,
    ...(onClose ? { onClose } : {}),
  });
}