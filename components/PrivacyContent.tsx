'use client';
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { LegalShell, type LegalDoc } from '@/components/LegalRich';
import { PRIVACY_DICTS, PRIVACY_LINK_LABELS } from '@/lib/i18n/privacy-dict';
type Loc = 'es' | 'en' | 'pt' | 'ja' | 'zh';
const LOCS: readonly Loc[] = ['es', 'en', 'pt', 'ja', 'zh'];
export default function PrivacyContent() {
  const { locale } = useI18n();
  const base = (locale || 'es').split('-')[0] as Loc;
  const loc: Loc = LOCS.includes(base) ? base : 'es';
  const docs = PRIVACY_DICTS as unknown as Record<string, LegalDoc>;
  const labels = PRIVACY_LINK_LABELS as unknown as Record<string, Record<string, string>>;
  const doc = docs[loc] ?? docs.es;
  const L = labels[loc] ?? labels.es;
  const pre = loc === 'es' ? '' : '/' + loc;
  return (
    <LegalShell
      doc={doc}
      labels={L}
      footer={[
        { href: pre + '/terms', label: L.terms },
        { href: pre + '/refunds', label: L.refunds },
        { href: pre + '/account', label: L.accountFooter },
        { href: pre + '/ai', label: L.ai },
      ]}
    />
  );
}
