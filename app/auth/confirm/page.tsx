import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Verificando tu cuenta · Clipedia',
  robots: { index: false, follow: false },
};

// El AuthConfirmGate del layout resuelve el token y muestra el cartel.
// Esta ruta existe para que el enlace del correo sea limpio y noindexable.
export default function AuthConfirmPage() {
  return <div className="min-h-[60dvh]" aria-hidden="true" />;
}