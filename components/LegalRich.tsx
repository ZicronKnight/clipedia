'use client';
import React from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export type LegalClause = { t: string; body?: string; listTitle?: string; list?: string[]; after?: string };
export type LegalDoc = {
  eyebrow: string;
  title: string;
  intro?: string;
  summaryTitle?: string;
  summary?: string[];
  clauses: LegalClause[];
  updated: string;
};

const TOKEN_HREF: Record<string, string> = {
  privacy: '/privacy', terms: '/terms', account: '/account', refunds: '/refunds',
  contact: 'mailto:soporte@clipedia.net',
  supabase: 'https://supabase.com/privacy', paddle: 'https://freemius.com/privacy',
};
const CODE_TOKENS: Record<string, string> = {
  descriptor: 'FREEMIUS* CLIPEDIA STUDIO', indexeddb: 'IndexedDB', localstorage: 'localStorage',
  ctm: 'ctm_…', sub: 'sub_…',
};

/** Texto con **negritas**, tokens de link {privacy} {supabase} {contact} y tokens de código {indexeddb} */
export function Rich({ text, labels }: { text: string; labels?: Record<string, string> }) {
  const { locale } = useI18n();
  const pre = !locale || locale === 'es' ? '' : '/' + locale.split('-')[0];
  const parts = text.split(/(\*\*[^*]+\*\*|\{[a-z_]+\})/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return <strong key={i} className="font-semibold text-slate-200">{p.slice(2, -2)}</strong>;
        }
        const m = /^\{([a-z_]+)\}$/.exec(p);
        if (!m) return <React.Fragment key={i}>{p}</React.Fragment>;
        const k = m[1];
        if (CODE_TOKENS[k]) {
          return <code key={i} className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[11px] text-slate-300">{CODE_TOKENS[k]}</code>;
        }
        const rawHref = TOKEN_HREF[k];
    const href = rawHref && rawHref.startsWith('/') ? pre + rawHref : rawHref;
        if (!href) return <React.Fragment key={i}>{p}</React.Fragment>;
        const cls = 'text-cyan-300 underline-offset-4 hover:underline';
        const label = labels?.[k] ?? (k === 'contact' ? 'soporte@clipedia.net' : rawHref);
        if (href.startsWith('mailto:')) return <a key={i} href={href} className={cls}>{label}</a>;
        if (href.startsWith('http')) return <a key={i} href={href} target="_blank" rel="noopener" className={cls}>{label}</a>;
        return <Link key={i} href={href} className={cls}>{label}</Link>;
      })}
    </>
  );
}

export function LegalShell({
  doc, labels, footer,
}: {
  doc: LegalDoc;
  labels?: Record<string, string>;
  footer: { href: string; label: string }[];
}) {
  return (
    <div className="mx-auto max-w-[760px] px-5 py-16 sm:px-7">
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{doc.eyebrow}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">{doc.title}</h1>
      {doc.intro && <p className="mt-4 text-[12px] leading-6 text-slate-400"><Rich text={doc.intro} labels={labels} /></p>}

      {doc.summary && (
        <section className="mt-8 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 p-6 sm:p-8">
          <h2 className="text-[13px] font-semibold uppercase tracking-[.14em] text-cyan-300">{doc.summaryTitle}</h2>
          <ul className="mt-4 space-y-2.5">
            {doc.summary.map((s, i) => (
              <li key={i} className="flex gap-3 text-[13px] leading-6 text-slate-300">
                <span aria-hidden="true" className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                <span><Rich text={s} labels={labels} /></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-4 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 px-6 py-1 sm:px-8">
        {doc.clauses.map((cl, i) => (
          <article key={i} className="border-b border-white/[0.06] py-5 last:border-b-0">
            <h2 className="text-[13.5px] font-semibold text-white">
              <span className="mr-2 font-mono text-[11px] text-violet-300">{String(i + 1).padStart(2, '0')}</span>
              {cl.t}
            </h2>
            <div className="mt-2 space-y-2 text-[12.5px] leading-6 text-slate-400">
              {cl.body && cl.body.split('\n\n').map((pg, pi) => (
                <p key={pi}><Rich text={pg} labels={labels} /></p>
              ))}
              {cl.list && (
                <>
                  {cl.listTitle && <p><Rich text={cl.listTitle} labels={labels} /></p>}
                  <ul className="list-disc space-y-1 pl-5 marker:text-violet-400">
                    {cl.list.map((li, j) => <li key={j}><Rich text={li} labels={labels} /></li>)}
                  </ul>
                </>
              )}
              {cl.after && <p><Rich text={cl.after} labels={labels} /></p>}
            </div>
          </article>
        ))}
      </section>

      <p className="mt-6 text-[11px] italic text-slate-500">{doc.updated}</p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/[0.07] pt-6 text-[11px] text-slate-500">
        {footer.map((f) => (
          <Link key={f.href} href={f.href} className="underline-offset-4 hover:text-slate-300 hover:underline">{f.label}</Link>
        ))}
      </div>
    </div>
  );
}