import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { LOCALIZED_HEADS } from '@/lib/i18n/localized-routes';

// Fuente de verdad: lib/i18n/routes.ts (LOCALES / PREFIXED).
const PREFIXED = ['en', 'pt', 'ja', 'zh'];
const ALL = ['es', 'en', 'pt', 'ja', 'zh'];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // RUTAS_DE_LAB · sólo en desarrollo; en producción no existen
  if (
    process.env.NODE_ENV === 'production' &&
    (pathname === '/debug' || pathname.startsWith('/debug/') ||
     pathname === '/lab-pipeline' || pathname.startsWith('/lab-pipeline/'))
  ) {
    return new NextResponse('Not found', { status: 404 });
  }
  const parts = pathname.split('/').filter(Boolean);
const seg = parts[0] || '';
const cookie = req.cookies.get('clipedia_locale')?.value;
const pref = cookie && PREFIXED.includes(cookie) ? cookie : null;
const bare = '/' + parts.join('/');

// /es y /es/... canonicalizan: una sola URL por contenido.
if (seg === 'es') {
  const rest = '/' + parts.slice(1).join('/');
  const restHead = parts[1] || '';
  const target = pref && LOCALIZED_HEADS.includes(restHead)
    ? '/' + pref + (rest === '/' ? '' : rest)
    : rest;
  const url = req.nextUrl.clone();
  url.pathname = target === '' ? '/' : target.replace(/\/+$/, '');
  return NextResponse.redirect(url, 308);
}

// Sin prefijo pero con idioma elegido: lo llevamos a su versión con prefijo.
// 307 y no 308: depende de una cookie, no puede quedar cacheado para siempre.
// Solo rutas que existen bajo app/[locale], para no mandar a un 404.
if (!PREFIXED.includes(seg) && pref && LOCALIZED_HEADS.includes(seg)) {
  const url = req.nextUrl.clone();
  url.pathname = '/' + pref + (bare === '/' ? '' : bare);
  return NextResponse.redirect(url, 307);
}

const locale = PREFIXED.includes(seg) ? seg : 'es';
const headers = new Headers(req.headers);
headers.set('x-clipedia-locale', locale);
return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|logo|fonts|.*\\.[\\w]+$).*)'],
};