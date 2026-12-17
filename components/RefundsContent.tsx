'use client';
import React from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { LEGAL } from '@/lib/legal';

export default function RefundsContent() {
  const { t, locale } = useI18n();
  const pre = !locale || locale === 'es' ? '' : '/' + locale.split('-')[0];
  const Block = ({ k, children }: { k: string; children: React.ReactNode }) => (
    <section className="rounded-[20px] border border-white/[0.08] bg-[#0a0c18]/75 p-6 sm:p-8">
      <h2 className="text-[13px] font-semibold uppercase tracking-[.14em] text-cyan-300">{t('refunds.' + k + '_title')}</h2>
      <div className="mt-3 space-y-2 text-[13px] leading-6 text-slate-400">{children}</div>
    </section>
  );
  return (
    <div className="mx-auto max-w-[760px] px-5 py-16 sm:px-7">
      <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-violet-300">{t('refunds.eyebrow')}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] text-white sm:text-4xl">{t('refunds.title')}</h1>
      <p className="mt-5 rounded-[16px] border border-emerald-300/25 bg-emerald-400/[0.05] p-5 text-[15px] leading-7 text-slate-200">
        {t('refunds.lead')}
      </p>
      <div className="mt-6 space-y-4">
        <Block k="how">
          <p>{t('refunds.how_1')}</p><p>{t('refunds.how_2')}</p><p>{t('refunds.how_3')}</p>
        </Block>
        <Block k="window"><p>{t('refunds.window_body')}</p></Block>
        <Block k="cancel">
          <p>{t('refunds.cancel_body')}</p>
          <p><Link href={pre + "/account"} className="font-medium text-cyan-300 underline-offset-4 hover:underline">{t('account.title')} →</Link></p>
        </Block>
        <Block k="operator">
          <p>{t('refunds.operator_body', { operator: LEGAL.operator, brand: LEGAL.brand, country: LEGAL.country })}</p>
          <p>{LEGAL.contact}</p>
        </Block>
      </div>
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-slate-500">
        <Link href={pre + "/terms"} className="hover:text-slate-300">{t('plus.footer.terms')}</Link>
        <Link href={pre + "/privacy"} className="hover:text-slate-300">{t('plus.footer.privacy')}</Link>
        <Link href={pre + "/plus"} className="hover:text-slate-300">Clipedia Plus</Link>
      </div>
    </div>
  );
}