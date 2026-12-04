'use client';
import React from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { Rich } from '@/components/LegalRich';
import { AI_DICTS, AI_LEAD_EN, type AiDoc } from '@/lib/i18n/ai-dict';

type Loc = 'es' | 'en' | 'pt' | 'ja';

export default function AiContent() {
  const { locale } = useI18n();
  const loc: Loc = (['es', 'en', 'pt', 'ja'] as const).includes(locale as Loc) ? (locale as Loc) : 'es';
  const d: AiDoc = AI_DICTS[loc];
  const labels = { privacy: d.links.privacy, terms: d.links.terms };

  return (
    <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-7">
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{d.eyebrow}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">{d.title}</h1>

      {/* Palanca 1: clasificación correcta en inglés, primero que nada */}
      <section className="mt-6 rounded-[16px] border border-cyan-300/25 bg-cyan-400/[0.05] p-5">
        <p className="text-[9px] font-semibold uppercase tracking-[.18em] text-cyan-300">Summary (EN)</p>
        <p className="mt-2 text-[12.5px] leading-6 text-slate-200">{AI_LEAD_EN}</p>
      </section>

      <p className="mt-5 text-[13px] leading-6 text-slate-300">{d.lead}</p>

      {/* Palanca 4: positivo primero, contraste ES / NO */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-[20px] border border-cyan-300/25 bg-[#0a0c18]/75 p-6">
          <h2 className="text-[12px] font-semibold uppercase tracking-[.14em] text-cyan-300">{d.isTitle}</h2>
          <ul className="mt-4 space-y-3">
            {d.is.map((x, i) => (
              <li key={i} className="flex gap-3 text-[12.5px] leading-6 text-slate-300">
                <span aria-hidden="true" className="mt-[2px] font-mono text-cyan-300">✓</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-[20px] border border-rose-400/25 bg-[#0a0c18]/75 p-6">
          <h2 className="text-[12px] font-semibold uppercase tracking-[.14em] text-rose-300">{d.notTitle}</h2>
          <ul className="mt-4 space-y-3">
            {d.not.map((x, i) => (
              <li key={i} className="flex gap-3 text-[12.5px] leading-6 text-slate-300">
                <span aria-hidden="true" className="mt-[2px] font-mono text-rose-300">✕</span>
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-4 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 px-6 py-1 sm:px-8">
        {d.sections.map((s, i) => (
          <article key={i} className="border-b border-white/[0.06] py-5 last:border-b-0">
            <h2 className="text-[13.5px] font-semibold text-white">
              <span className="mr-2 font-mono text-[11px] text-violet-300">{String(i + 1).padStart(2, '0')}</span>
              {s.t}
            </h2>
            <p className="mt-2 text-[12.5px] leading-6 text-slate-400"><Rich text={s.body} labels={labels} /></p>
          </article>
        ))}
      </section>

      <section className="mt-4 rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 p-6 sm:p-8">
        <h2 className="text-[12px] font-semibold uppercase tracking-[.14em] text-violet-300">{d.verifyTitle}</h2>
        <ol className="mt-4 space-y-2">
          {d.verify.map((x, i) => (
            <li key={i} className="flex gap-3 font-mono text-[11.5px] leading-6 text-slate-300">
              <span className="text-violet-300">{i + 1}.</span>
              <span>{x}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[11.5px] text-slate-400">{d.contact}</p>
      </section>

      <p className="mt-6 text-[11px] italic text-slate-500">{d.updated}</p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/[0.07] pt-6 text-[11px] text-slate-500">
        <Link href="/terms" className="underline-offset-4 hover:text-slate-300 hover:underline">{d.links.terms}</Link>
        <Link href="/privacy" className="underline-offset-4 hover:text-slate-300 hover:underline">{d.links.privacy}</Link>
        <Link href="/refunds" className="underline-offset-4 hover:text-slate-300 hover:underline">{d.links.refunds}</Link>
        <Link href="/account" className="underline-offset-4 hover:text-slate-300 hover:underline">{d.links.account}</Link>
      </div>
    </div>
  );
}