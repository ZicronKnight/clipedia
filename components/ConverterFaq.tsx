'use client';
import { useI18n } from '@/lib/i18n';

export default function ConverterFaq() {
  const { t } = useI18n();
  const items = [1, 2, 3, 4].map((n) => ({
    q: t('converter.faq.q' + n),
    a: t('converter.faq.a' + n),
  }));
  return (
    <section className="mx-auto w-full max-w-[1120px] px-5 pb-20 sm:px-7">
      <style>{`@keyframes faqIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
      <div className="rounded-[20px] border border-white/[0.08] bg-[#0a0e18]/80 p-6 sm:p-9">
        <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl">
          {t('converter.faq.title')}
        </h2>
        <div className="mt-6 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {items.map((f, i) => (
            <div key={f.q} style={{ animation: `faqIn .5s ease ${i * 70}ms both` }}>
              <h3 className="text-[13.5px] font-bold leading-snug text-cyan-300">{f.q}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
