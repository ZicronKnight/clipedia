import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Términos y Condiciones · Clipedia',
  description:
    'Términos y Condiciones de Clipedia: licencia de contenido royalty-free, planes y precios, renovación y cancelación, procesamiento local y responsabilidad.',
};

const RESUMEN: ReactNode[] = [
  <>Todo el procesamiento de tus archivos ocurre en tu navegador. Nunca subimos tus videos a un servidor, y por lo tanto <strong className="font-semibold text-slate-200">no podemos verlos, respaldarlos ni recuperarlos</strong>.</>,
  <>Los clips de la biblioteca son royalty-free: los usás en proyectos comerciales y los monetizás, pero no los revendés sueltos como si fueran tu propio stock.</>,
  <>Plus se renueva solo hasta que lo canceles. Cancelás cuando quieras desde tu cuenta y seguís adentro hasta el fin del período pagado.</>,
  <>Nada en estos términos limita derechos legales obligatorios de tu país.</>,
];

type Clausula = { n: number; t: string; c: ReactNode };

const CLAUSULAS: Clausula[] = [
  {
    n: 1,
    t: 'Quién presta el servicio',
    c: (
      <>
        Clipedia es una plataforma de metraje generado por IA y herramientas de video (conversor y editor "Studio") que se ejecutan íntegramente en el navegador del usuario. El servicio y la licencia de contenido los presta <strong className="font-semibold text-slate-200">Pablo Homrich, titular de Clipedia, con domicilio en Uruguay</strong>. La venta, el cobro, la facturación y la gestión de impuestos de cada compra los realiza <strong className="font-semibold text-slate-200">Paddle.com Market Ltd</strong> como comerciante registrado (merchant of record); en tu resumen bancario el cargo figura como <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">PAYPAL *PADDLE.NET</code>.
      </>
    ),
  },
  {
    n: 2,
    t: 'Aceptación',
    c: <>Al crear una cuenta, descargar contenido o usar cualquier herramienta de Clipedia, aceptás estos términos. Si no estás de acuerdo, no uses el servicio.</>,
  },
  {
    n: 3,
    t: 'Cuentas',
    c: <>Necesitás una cuenta para descargar y para Plus. Debés ser mayor de edad para contratar planes pagos, o contar con autorización de tu tutor. Sos responsable de la veracidad de tus datos, de la custodia de tu contraseña y de toda actividad bajo tu cuenta. Podés tener una cuenta por persona. Podemos suspender o cerrar cuentas por fraude, abuso o violación de estos términos.</>,
  },
  {
    n: 4,
    t: 'Procesamiento local y privacidad (característica esencial)',
    c: (
      <>
        La conversión, edición, export, autoguardado y proxies ocurren en tu dispositivo mediante WebAssembly; ningún archivo tuyo se sube a nuestros servidores. Como consecuencia, <strong className="font-semibold text-slate-200">no tenemos acceso ni copia de tus proyectos</strong>: si borrás los datos del navegador o cambiás de dispositivo, ese material no puede recuperarse desde nuestro lado. Guardá tus propios respaldos. El tratamiento de datos de cuenta se describe en la <Link href="/privacy" className="text-cyan-300 underline-offset-4 hover:underline">Política de Privacidad</Link>.
      </>
    ),
  },
  {
    n: 5,
    t: 'Planes y precios',
    c: <>El plan Free incluye descargas y exports en 720p sin límite y sin marca de agua, hasta 3 descargas de clips en 1080p por día, 1 export del Studio en 1080p por día, y el conversor hasta 720p en formatos básicos. Clipedia Plus (USD 4.99/mes o USD 39.99/año) desbloquea descargas y exports ilimitados en 1080p y 4K, formatos WAV/FLAC/M4A, Subtitle Studio Plus, todos los modelos de transcripción y ausencia de publicidad. Los precios se expresan en USD; el checkout muestra el total final con los impuestos de tu país antes de pagar. Podemos modificar precios con aviso previo; el cambio no afecta períodos ya pagados.</>,
  },
  {
    n: 6,
    t: 'Renovación automática y cancelación',
    c: <>Las suscripciones se renuevan automáticamente al vencimiento de cada período (mensual o anual) hasta que las canceles. Podés cancelar en cualquier momento desde tu página de cuenta; al hacerlo no se generan nuevos cobros y mantenés el acceso completo hasta el final del período ya pagado. Los clips que hayas descargado bajo una licencia válida conservan su licencia después de la cancelación.</>,
  },
  {
    n: 7,
    t: 'Licencia del contenido de la biblioteca',
    c: (
      <>
        <p>Mientras tu licencia esté activa, te otorgamos una licencia <strong className="font-semibold text-slate-200">no exclusiva, mundial y perpetua</strong> sobre cada clip que descargues, para usarlo, integrarlo y modificarlo dentro de tus propios proyectos (videos, publicidad, redes, clientes, monetización), incluso con fines comerciales. El contenido es generado por IA y curado por Clipedia; la licencia es no exclusiva: otros usuarios pueden descargar el mismo clip.</p>
        <p className="pt-1"><strong className="font-semibold text-slate-200">No podés:</strong></p>
        <ul className="list-disc space-y-1 pl-5 marker:text-violet-400">
          <li>revender, redistribuir o poner a disposición los archivos sueltos, o como biblioteca competitiva;</li>
          <li>afirmar propiedad o exclusividad sobre ellos;</li>
          <li>usarlos como marca, logo o elemento de identidad registrable;</li>
          <li>emplearlos en contenido ilícito, difamatorio, pornográfico o que implique endoso de personas o marcas sin autorización.</li>
        </ul>
      </>
    ),
  },
  {
    n: 8,
    t: 'Tu contenido',
    c: <>Todo lo que importás, editás o creás (videos, imágenes, audios, textos, proyectos) es y sigue siendo tuyo. No reclamamos derechos sobre tu material, y no lo recibimos ni lo almacenamos (ver cláusula 4). Sos responsable de contar con los derechos de todo lo que incorpores a tus proyectos.</>,
  },
  {
    n: 9,
    t: 'Uso aceptable',
    c: <>Queda prohibido: usar el servicio para fines ilícitos; eludir o automatizar cuotas y límites; abusar sistemáticamente de los mecanismos de reembolso o del plan Free para revender contenido; extraer o revender la biblioteca de forma masiva; atacar, sobrecargar o realizar ingeniería inversa del servicio; y compartir credenciales. El incumplimiento habilita la suspensión de la cuenta sin perjuicio de otras acciones.</>,
  },
  {
    n: 10,
    t: 'Propiedad intelectual del software',
    c: <>El código, el diseño, los iconos, la marca Clipedia y la interfaz son propiedad de su titular. Estos términos no otorgan licencia alguna sobre ellos más allá del uso normal del servicio.</>,
  },
  {
    n: 11,
    t: 'Disponibilidad y cambios',
    c: <>El servicio se ofrece tal como está disponible. Podemos mejorar, modificar o retirar funciones (incluidas funciones en beta) sin que ello genere derecho a compensación, respetando los períodos ya pagados. No garantizamos acceso ininterrumpido; el rendimiento del editor y del export depende de tu dispositivo y navegador.</>,
  },
  {
    n: 12,
    t: 'Descargo y limitación de responsabilidad',
    c: <>En la máxima medida permitida por ley, Clipedia no responde por lucro cesante, pérdida de datos o proyectos locales (ver cláusula 4), ni por daños indirectos. Nuestra responsabilidad total acumulada se limita al importe que hayas pagado por el servicio en los últimos 12 meses. Nada en esta cláusula limita derechos que la ley de tu país no permita excluir.</>,
  },
  {
    n: 13,
    t: 'Ley aplicable',
    c: <>Estos términos se rigen por las leyes de Uruguay, con jurisdicción de los tribunales de Montevideo, sin perjuicio de las normas de protección al consumidor de tu domicilio que resulten de aplicación obligatoria. Las disputas relativas al cobro pueden gestionarse también ante Paddle como comerciante registrado.</>,
  },
  {
    n: 14,
    t: 'Cambios a estos términos',
    c: <>Podemos actualizarlos; lo anunciaremos en esta página con nueva fecha de versión y, para cambios sustanciales que afecten cuentas pagas, por correo. El uso continuado después del cambio implica aceptación.</>,
  },
  {
    n: 15,
    t: 'Contacto',
    c: <>soporte@clipedia.net · Clipedia es operado por Pablo Homrich, Uruguay.</>,
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[760px] px-5 py-16 sm:px-7">
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">Documento legal</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">Términos y Condiciones</h1>

      <section className="mt-8 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 p-6 sm:p-8">
        <h2 className="text-[13px] font-semibold uppercase tracking-[.14em] text-cyan-300">Resumen del Servicio</h2>
        <ul className="mt-4 space-y-2.5">
          {RESUMEN.map((r, i) => (
            <li key={i} className="flex gap-3 text-[13px] leading-6 text-slate-300">
              <span aria-hidden="true" className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 px-6 py-1 sm:px-8">
        {CLAUSULAS.map((cl) => (
          <article key={cl.n} className="border-b border-white/[0.06] py-5 last:border-b-0">
            <h2 className="text-[13.5px] font-semibold text-white">
              <span className="mr-2 font-mono text-[11px] text-violet-300">{String(cl.n).padStart(2, '0')}</span>
              {cl.t}
            </h2>
            <div className="mt-2 space-y-2 text-[12.5px] leading-6 text-slate-400">{cl.c}</div>
          </article>
        ))}
      </section>

      <p className="mt-6 text-[11px] italic text-slate-500">Última actualización: 4 de diciembre de 2026.</p>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/[0.07] pt-6 text-[11px] text-slate-500">
        <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">Política de reembolsos</Link>
        <Link href="/privacy" className="underline-offset-4 hover:text-slate-300 hover:underline">Política de Privacidad</Link>
        <Link href="/account" className="underline-offset-4 hover:text-slate-300 hover:underline">Tu cuenta y cancelación</Link>
      </div>
    </div>
  );
}