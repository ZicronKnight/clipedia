'use client';

declare global { interface Window { Paddle?: any } }

const TOKEN = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || '';
const SANDBOX = process.env.NEXT_PUBLIC_PADDLE_ENV === 'sandbox';

let ready: Promise<any> | null = null;

export function loadPaddle(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('client only'));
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
      P.Initialize({ token: TOKEN });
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

/**
 * Abre el checkout con customData.user_id — Paddle lo copia de la transaction
 * a la subscription, y así el webhook sabe a quién activar.
 * NO se da acceso acá: el alta la decide el webhook en el servidor.
 */
export async function openPlusCheckout({ priceId, userId, email, onClose }: CheckoutArgs) {
  const P = await loadPaddle();
  P.Checkout.open({
    items: [{ priceId, quantity: 1 }],
    customData: { user_id: userId },
    ...(email ? { customer: { email } } : {}),
    settings: {
      theme: 'dark',
      displayMode: 'overlay',
      successUrl: `${window.location.origin}/plus?checkout=done`,
      allowLogout: false,
    },
    ...(onClose ? { onClose } : {}),
  });
}