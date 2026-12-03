import type { Metadata } from 'next';
import AuthForm from '@/components/AuthForm';

export const metadata: Metadata = {
  title: 'Creá tu cuenta gratis | Clipedia',
  description: 'Sin tarjeta. Tu cuota 1080p se activa al instante.',
  alternates: { canonical: '/signup' },
};

export default function Page() {
  return (
    <main className="relative flex min-h-[calc(100dvh-57px)] items-center justify-center overflow-hidden bg-[#050b18] px-4 py-12">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-cyan-500/12 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-fuchsia-500/12 blur-3xl" />
      <AuthForm mode="signup" />
    </main>
  );
}
