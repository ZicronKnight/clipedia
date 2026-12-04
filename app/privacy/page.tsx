import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Política de Privacidad · Clipedia',
  description:
    'Política de Privacidad de Clipedia: qué datos recolectamos, cómo los usamos, y por qué tus archivos nunca salen de tu navegador.',
};

type Clausula = { n: number; t: string; c: ReactNode };

const CLAUSULAS: Clausula[] = [
  {
    n: 1,
    t: 'Quiénes somos',
    c: (
      <>
        Clipedia es operado por <strong className="font-semibold text-slate-200">Pablo Homrich</strong>, con domicilio en Uruguay. Esta política explica qué datos recolectamos, para qué los usamos y qué derechos tenés sobre ellos. Si tenés dudas sobre el tratamiento de tus datos, escribinos a <a href="mailto:soporte@clipedia.net" className="text-cyan-300 underline-offset-4 hover:underline">soporte@clipedia.net</a>.
      </>
    ),
  },
  {
    n: 2,
    t: 'Tus archivos nunca salen de tu navegador',
    c: (
      <>
        <p>
          El procesamiento de video, audio e imágenes de Clipedia (conversión, edición, export, autoguardado, proxies, filmstrips, subtítulos por Whisper) ocurre <strong className="font-semibold text-slate-200">íntegramente en tu dispositivo</strong> mediante WebAssembly. Ningún archivo multimedia tuyo se sube a nuestros servidores ni pasa por ningún proveedor tercero.
        </p>
        <p>
          El autoguardado de proyectos y los proxies de edición viven en el <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">IndexedDB</code> local de tu navegador. Si borrás los datos del navegador o cambiás de dispositivo, ese material se pierde y no podemos recuperarlo.
        </p>
      </>
    ),
  },
  {
    n: 3,
    t: 'Datos que recolectamos',
    c: (
      <>
        <p className="pb-1">Recolectamos únicamente los datos necesarios para operar el servicio:</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-violet-400">
          <li>
            <strong className="font-semibold text-slate-200">Cuenta:</strong> email, contraseña hasheada y UUID de usuario (almacenados por Supabase).
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Suscripción:</strong> ID de cliente en Paddle (<code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">ctm_…</code>), ID de suscripción (<code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">sub_…</code>), plan (mensual o anual), estado y período vigente.
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Uso:</strong> contador diario de descargas y exports por usuario (para aplicar los límites del plan Free).
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Perfil:</strong> nombre opcional y avatar (si los cargás). El avatar se reduce localmente antes de subirse.
          </li>
        </ul>
        <p className="pt-2">
          No recolectamos datos de navegación cruzada, ni identificadores de publicidad, ni historial de lo que editás (eso vive en tu navegador).
        </p>
      </>
    ),
  },
  {
    n: 4,
    t: 'Proveedores que procesan datos en nuestro nombre',
    c: (
      <>
        <p className="pb-1">Para operar el servicio usamos proveedores que reciben los datos mínimos necesarios:</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-violet-400">
          <li>
            <strong className="font-semibold text-slate-200">Supabase</strong> — autenticación, base de datos y almacenamiento del avatar. Opera dentro de la Unión Europea. Política de privacidad: <a href="https://supabase.com/privacy" target="_blank" rel="noopener" className="text-cyan-300 underline-offset-4 hover:underline">supabase.com/privacy</a>.
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Paddle.com Market Ltd</strong> — comerciante registrado (merchant of record) para cobros, facturación, impuestos y reembolsos. Paddle recolecta los datos de pago necesarios para la transacción; nosotros no vemos ni almacenamos números de tarjeta. Política: <a href="https://paddle.com/privacy" target="_blank" rel="noopener" className="text-cyan-300 underline-offset-4 hover:underline">paddle.com/privacy</a>.
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Cloudflare</strong> — DNS, CDN y proxy de protección, y almacenamiento (R2) de la biblioteca pública de efectos de sonido (1004 MP3 de uso común, no datos de usuarios).
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Vercel</strong> — hosting de la aplicación.
          </li>
        </ul>
        <p className="pt-2">
          Ninguno de estos proveedores recibe tus archivos de video, audio o imagen: esos nunca salen de tu navegador (ver cláusula 2).
        </p>
      </>
    ),
  },
  {
    n: 5,
    t: 'Cookies y almacenamiento local',
    c: (
      <>
        <p className="pb-1">Usamos cookies y almacenamiento del navegador con fines estrictamente funcionales:</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-violet-400">
          <li>
            <strong className="font-semibold text-slate-200">Sesión de autenticación</strong> — para mantener tu login entre visitas.
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Idioma preferido</strong> — para recordar en qué idioma querés la interfaz.
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Preferencias del editor</strong> (proxies activados/desactivados) — en <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">localStorage</code>.
          </li>
          <li>
            <strong className="font-semibold text-slate-200">Proyectos en curso y proxies de edición</strong> — en <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">IndexedDB</code>, solo en tu dispositivo.
          </li>
        </ul>
        <p className="pt-2">
          No usamos cookies de terceros para publicidad ni rastreo de comportamiento.
        </p>
      </>
    ),
  },
  {
    n: 6,
    t: 'Para qué usamos tus datos',
    c: (
      <>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-violet-400">
          <li>Proveer el servicio: autenticarte, aplicar los límites del plan Free y desbloquear Plus cuando corresponde.</li>
          <li>Enviarte correos de cuenta: confirmación de registro, restablecimiento de contraseña, cambios en tu suscripción y avisos de seguridad.</li>
          <li>Responder a tus consultas en <a href="mailto:soporte@clipedia.net" className="text-cyan-300 underline-offset-4 hover:underline">soporte@clipedia.net</a>.</li>
          <li>Cumplir obligaciones legales y fiscales (Paddle emite las facturas y liquida los impuestos correspondientes a cada país).</li>
          <li>Detectar y prevenir abuso (descargas masivas sistemáticas para revender, fraude de reembolso, ataques al servicio).</li>
        </ul>
      </>
    ),
  },
  {
    n: 7,
    t: 'Retención',
    c: (
      <>
        Conservamos tus datos de cuenta y suscripción mientras tu cuenta esté activa y por el tiempo necesario para cumplir obligaciones legales. Cuando cancelás la suscripción mantenemos el acceso hasta el final del período pagado; al cerrar la cuenta de manera definitiva, los datos personales se eliminan salvo los que debamos conservar por ley (por ejemplo, registros fiscales de transacciones).
      </>
    ),
  },
  {
    n: 8,
    t: 'Tus derechos',
    c: (
      <>
        <p className="pb-1">Podés ejercer en cualquier momento los derechos de:</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-violet-400">
          <li><strong className="font-semibold text-slate-200">Acceso</strong> — pedinos qué datos tenemos sobre vos.</li>
          <li><strong className="font-semibold text-slate-200">Rectificación</strong> — corregir datos inexactos (email, nombre, avatar).</li>
          <li><strong className="font-semibold text-slate-200">Supresión</strong> — eliminar tu cuenta y los datos asociados.</li>
          <li><strong className="font-semibold text-slate-200">Portabilidad</strong> — recibir tus datos en un formato estructurado.</li>
          <li><strong className="font-semibold text-slate-200">Oposición</strong> — oponerte a tratamientos específicos cuando aplique.</li>
        </ul>
        <p className="pt-2">
          Para ejercer cualquiera de estos derechos escribinos a <a href="mailto:soporte@clipedia.net" className="text-cyan-300 underline-offset-4 hover:underline">soporte@clipedia.net</a>. También podés cerrar tu cuenta desde la interfaz o contactar directamente a Paddle para temas relacionados con pagos y facturación.
        </p>
      </>
    ),
  },
  {
    n: 9,
    t: 'Transferencias internacionales',
    c: (
      <>
        Clipedia se opera desde Uruguay, pero Supabase y Vercel pueden almacenar datos en la Unión Europea y Cloudflare en su red global. Los proveedores aplican mecanismos de transferencia adecuados (cláusulas contractuales tipo de la UE, certificación de cumplimiento) y limitan el tratamiento a lo estrictamente necesario para prestar el servicio. Paddle procesa pagos a nivel global como merchant of record conforme a las normas de cada jurisdicción.
      </>
    ),
  },
  {
    n: 10,
    t: 'Seguridad',
    c: (
      <>
        Las contraseñas se almacenan hasheadas por Supabase (nunca en texto plano). La comunicación con el sitio va cifrada por HTTPS. El secreto del webhook de Paddle se verifica con HMAC-SHA256 y comparación timing-safe. Los archivos del usuario no atraviesan nuestros servidores (ver cláusula 2), lo que reduce drásticamente la superficie de exposición.
      </>
    ),
  },
  {
    n: 11,
    t: 'Menores de edad',
    c: (
      <>
        Clipedia no está dirigido a menores de 13 años. Los planes pagos requieren ser mayor de edad o contar con autorización de un tutor. Si detectamos que un menor ha creado una cuenta sin la autorización correspondiente, la eliminaremos.
      </>
    ),
  },
  {
    n: 12,
    t: 'Cambios a esta política',
    c: (
      <>
        Podemos actualizar esta política; lo anunciaremos en esta página con nueva fecha de versión y, para cambios sustanciales que afecten a cuentas activas, por correo al email de la cuenta. El uso continuado del servicio después del cambio implica aceptación de la nueva versión.
      </>
    ),
  },
  {
    n: 13,
    t: 'Contacto',
    c: (
      <>
        <p>Para consultas sobre esta política y el tratamiento de tus datos:</p>
        <ul className="list-disc space-y-1 pl-5 pt-1 marker:text-violet-400">
          <li>
            Privacidad y soporte general: <a href="mailto:soporte@clipedia.net" className="text-cyan-300 underline-offset-4 hover:underline">soporte@clipedia.net</a>
          </li>
          <li>
            Facturación y reembolsos: a través del <Link href="/account" className="text-cyan-300 underline-offset-4 hover:underline">portal de tu cuenta</Link> o contactando a Paddle como comerciante registrado.
          </li>
        </ul>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[760px] px-5 py-16 sm:px-7">
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">Documento legal</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">Política de Privacidad</h1>
      <p className="mt-4 text-[12px] leading-6 text-slate-400">
        Esta política describe qué datos recolecta Clipedia, para qué los usa y qué derechos tenés. La premisa central es simple: <span className="font-semibold text-slate-200">tus archivos nunca salen de tu navegador</span>.
      </p>

      <section className="mt-8 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 px-6 py-1 sm:px-8">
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
        <Link href="/terms" className="underline-offset-4 hover:text-slate-300 hover:underline">Términos y Condiciones</Link>
        <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">Política de reembolsos</Link>
        <Link href="/account" className="underline-offset-4 hover:text-slate-300 hover:underline">Tu cuenta</Link>
      </div>
    </div>
  );
}