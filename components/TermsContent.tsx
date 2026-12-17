'use client';
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { LegalShell, type LegalDoc } from '@/components/LegalRich';
import { TERMS_DICTS, TERMS_LINK_LABELS } from '@/lib/i18n/terms-dict';
type Loc = 'es' | 'en' | 'pt' | 'ja' | 'zh';
const LOCS: readonly Loc[] = ['es', 'en', 'pt', 'ja', 'zh'];
export default function TermsContent() {
  const { locale } = useI18n();
  const base = (locale || 'es').split('-')[0] as Loc;
  const loc: Loc = LOCS.includes(base) ? base : 'es';
  const docs = TERMS_DICTS as unknown as Record<string, LegalDoc>;
  const labels = TERMS_LINK_LABELS as unknown as Record<string, Record<string, string>>;
  const doc = docs[loc] ?? docs.es;
  const L = labels[loc] ?? labels.es;
  const pre = loc === 'es' ? '' : '/' + loc;
  return (
    <LegalShell
      doc={doc}
      labels={{ privacy: L.privacy, account: L.account, refunds: L.refunds, contact: L.contact }}
      footer={[
        { href: pre + '/refunds', label: L.refunds },
        { href: pre + '/privacy', label: L.privacy },
        { href: pre + '/account', label: L.account },
        { href: pre + '/ai', label: L.ai },
      ]}
    />
  );
}
