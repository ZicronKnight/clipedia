import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PREFIXED = ['en', 'pt', 'ja'];
const ALL = ['es', 'en', 'pt', 'ja'];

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
  const seg = pathname.split('/').filter(Boolean)[0];

  // /es y /es/... canonicalizan a la raíz: una sola URL por contenido.
  if (seg === 'es') {
    const bare = '/' + pathname.split('/').filter(Boolean).slice(1).join('/');
    const url = req.nextUrl.clone();
    url.pathname = bare === '/' ? '/' : bare.replace(/\/+$/, '');
    return NextResponse.redirect(url, 308);
  }

  const fromPath = PREFIXED.includes(seg) ? seg : null;
  const cookie = req.cookies.get('clipedia_locale')?.value;
  const locale = fromPath || 'es';

  const headers = new Headers(req.headers);
  headers.set('x-clipedia-locale', locale);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|logo|fonts|.*\\.[\\w]+$).*)'],
};