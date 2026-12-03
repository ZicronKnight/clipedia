'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { DICTS, es, type Dict } from './i18n/dictionaries';
import { LOCALES, HTML_LANG, isLocale, isPrefixed, type Locale } from './i18n/routes';

export { LOCALES, type Locale };

export const LOCALE_META: Record<Locale, { native: string; english: string; code: string }> = {
  es: { native: 'Español', english: 'Spanish', code: 'ES' },
  en: { native: 'English', english: 'English', code: 'EN' },
  pt: { native: 'Português', english: 'Portuguese', code: 'PT' },
  ja: { native: '日本語', english: 'Japanese', code: 'JA' },
};

const COOKIE = 'clipedia_locale';
const STORE = 'clipedia:locale';

function persist(l: Locale) {
  try { localStorage.setItem(STORE, l); } catch {}
  try { document.cookie = COOKIE + '=' + l + ';path=/;max-age=31536000;samesite=lax'; } catch {}
}
function walk(obj: unknown, path: string[]): string | null {
  let cur: any = obj;
  for (const k of path) {
    if (cur == null || typeof cur !== 'object') return null;
    cur = cur[k];
  }
  return typeof cur === 'string' ? cur : null;
}

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dict: Dict;
  locked: boolean;
};

const I18nContext = createContext<Ctx>({ locale: 'es', setLocale: () => {}, t: (k) => k, dict: es, locked: false });

/**
 * El idioma sale de la URL, no de un estado que pueda quedar viejo.
 * usePathname() se actualiza en navegación cliente, así el header (que vive
 * en el layout raíz y no se re-monta) sigue a la ruta al instante.
 * Sin prefijo = español, que es la versión canónica en la raíz.
 */
export function I18nProvider({ children, locale: forced }: { children: React.ReactNode; locale?: Locale }) {
  const pathname = usePathname() || '/';
  const seg = pathname.split('/').filter(Boolean)[0];
  const locale: Locale = isPrefixed(seg) ? seg : 'es';
  const locked = isPrefixed(seg);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[locale];
    persist(locale);
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    if (!isLocale(l)) return;
    persist(l);
    window.dispatchEvent(new CustomEvent('clipedia:locale', { detail: l }));
  }, []);

  const dict = useMemo(() => DICTS[locale] ?? es, [locale]);
  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const path = key.split('.');
      const raw = walk(dict, path) ?? walk(es, path) ?? key;
      if (!vars) return raw;
      return raw.replace(/\{(\w+)\}/g, (m, n) => (vars[n] !== undefined ? String(vars[n]) : m));
    },
    [dict]
  );

  const value = useMemo(() => ({ locale, setLocale, t, dict, locked }), [locale, setLocale, t, dict, locked]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() { return useContext(I18nContext); }