// fix-hidratacion-idioma.mjs — el idioma del servidor llega al provider + reloj estable
import fs from 'node:fs';
const done = [], skip = [], fails = [];

/* ═══ 1 · Layout raíz: pasar el idioma del middleware al I18nProvider ═══ */
{
  const P = ['app/layout.tsx', 'app/layout.jsx'].find((f) => fs.existsSync(f));
  if (!P) fails.push('no existe app/layout.tsx');
  else {
    let s = fs.readFileSync(P, 'utf8');
    fs.writeFileSync(P + '.bak-hidra', s);
    const before = s;

    // imports necesarios
    if (!/from 'next\/headers'/.test(s)) {
      const imp = /^import[^\r\n]*$/m.exec(s);
      const at = imp ? imp.index + imp[0].length : 0;
      s = s.slice(0, at) + "\nimport { headers } from 'next/headers';" + s.slice(at);
      done.push('import headers');
    }
    if (!/isLocale/.test(s)) {
      const imp = /^import[^\r\n]*$/m.exec(s);
      const at = imp ? imp.index + imp[0].length : 0;
      s = s.slice(0, at) + "\nimport { HTML_LANG, isLocale } from '@/lib/i18n/routes';" + s.slice(at);
      done.push('import routes');
    }

    // layout async + lectura del header
    if (!/x-clipedia-locale/.test(s)) {
      s = s.replace(/export\s+default\s+function\s+(\w+)/, 'export default async function $1');
      const fn = /export\s+default\s+async\s+function\s+\w+\s*\([^)]*\)\s*\{/.exec(s);
      if (fn) {
        const at = fn.index + fn[0].length;
        s = s.slice(0, at) + "\n  const h = await headers();\n  const raw = h.get('x-clipedia-locale') || 'es';\n  const locale = isLocale(raw) ? raw : 'es';\n  const lang = HTML_LANG[locale];" + s.slice(at);
        done.push('lectura del header de idioma');
      } else fails.push('no ubico la función del layout');
    } else if (!/const locale = isLocale\(raw\)/.test(s)) {
      s = s.replace(/(const raw = h\.get\('x-clipedia-locale'\) \|\| 'es';)/,
        "$1\n  const locale = isLocale(raw) ? raw : 'es';");
      done.push('variable locale');
    }

    // <html lang>
    if (!/lang=\{lang\}/.test(s)) {
      s = s.replace(/<html([^>]*?)\slang=(?:"[^"]*"|\{[^}]*\})/, '<html$1 lang={lang}');
      if (!/lang=\{lang\}/.test(s)) s = s.replace(/<html(?![^>]*lang)/, '<html lang={lang}');
      done.push('<html lang> dinámico');
    }

    // El provider recibe el idioma del servidor
    if (/<I18nProvider\s*>/.test(s)) {
      s = s.replace(/<I18nProvider\s*>/g, '<I18nProvider locale={locale}>');
      done.push('I18nProvider locale={locale}');
    } else if (!/<I18nProvider\s+locale=/.test(s)) {
      fails.push('no ubico <I18nProvider> en el layout');
    } else skip.push('provider ya recibe locale');

    if (s !== before) fs.writeFileSync(P, s);
  }
}

/* ═══ 2 · SiteHeader: el contador de cuota no puede variar entre SSR y cliente ═══ */
{
  const P = 'components/SiteHeader.tsx';
  if (!fs.existsSync(P)) skip.push('SiteHeader (no existe)');
  else {
    let s = fs.readFileSync(P, 'utf8');
    fs.writeFileSync(P + '.bak-hidra', s);
    const before = s;

    if (/useState\(\(\) => fmtCountdown\(msUntilReset\(\)\)\)/.test(s)) {
      s = s.replace(/useState\(\(\) => fmtCountdown\(msUntilReset\(\)\)\)/, "useState('—')");
      done.push('countdown con placeholder estable');
    } else skip.push('countdown (ya estable)');

    if (!/setCountdown\(fmtCountdown\(msUntilReset\(\)\)\);\s*\r?\n\s*const id = window\.setInterval/.test(s)) {
      const re = /(useEffect\(\(\) => \{\s*\r?\n)(\s*const id = window\.setInterval\(\(\) => setCountdown)/;
      if (re.test(s)) {
        s = s.replace(re, (_m, a, b) => a + '    setCountdown(fmtCountdown(msUntilReset()));\n' + b);
        done.push('countdown se calcula post-hidratación');
      } else skip.push('countdown effect');
    }

    if (s !== before) fs.writeFileSync(P, s);
  }
}

if (fails.length) {
  console.error('❌ Problemas:'); fails.forEach((f) => console.error('   · ' + f));
  if (!done.length) process.exit(1);
}
console.log('✅ Aplicado:', done.length ? done.join(', ') : '(nada)');
if (skip.length) console.log('ℹ️ Omitido:', skip.join(', '));
console.log('\n▶️  Reiniciá el dev server y probá /en, /ja y la raíz con la cookie en otro idioma.');