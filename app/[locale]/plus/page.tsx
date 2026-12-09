import type { Metadata } from 'next';
import { buildMetadata, PREFIXED, isPrefixed, type Locale } from '@/lib/i18n/routes';
import PlusPricing from '@/components/PlusPricing';

const FAQ_LD = [
  { q: '¿Mis archivos se suben a algún servidor?', a: 'Nunca. La conversión, la edición y el export corren dentro de tu navegador con FFmpeg compilado a WebAssembly. Pagar desbloquea calidad y herramientas, no cambia dónde se procesa tu material.' },
  { q: '¿Por qué no hay marca de agua ni en el plan gratis?', a: 'Porque un clip con un sello encima no sirve. El 720p es realmente usable y Plus se paga por escala: 4K, cuotas ilimitadas y herramientas profesionales.' },
  { q: '¿Cómo funcionan las 3 descargas y el export diario?', a: 'Con cuenta gratis tenés 3 descargas de clips en 1080p por día y 1 export del Studio en 1080p por día. Se renuevan a medianoche. El 720p no tiene techo.' },
  { q: '¿El plan anual se cobra todo junto?', a: 'Sí: USD 39.99 una vez por año, equivalente a USD 3.33 por mes. Frente a 12 meses sueltos (USD 59.88) ahorrás USD 19.89. Conviene desde el mes 9.' },
  { q: '¿Puedo cancelar cuando quiera?', a: 'Sí, en un clic desde tu cuenta. Mantenés el acceso hasta el final del período pagado y tus proyectos siguen guardados en tu navegador.' },
  { q: '¿Qué métodos de pago van a aceptar?', a: 'Al lanzamiento: tarjetas y PayPal a través de Freemius, nuestro comerciante registrado (merchant of record). Durante la beta privada la activación es manual por email, sin tarjeta.' },
];

export default function PlusPage() {
  return (
    <main className="min-h-screen bg-[#050b18] text-slate-200">
      
      
      <PlusPricing />
    </main>
  );
}
export function generateStaticParams() {
  return PREFIXED.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixed(locale)) return {};
  return buildMetadata(locale as Locale, 'plus');
}
