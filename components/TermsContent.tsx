'use client';
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { LegalShell } from '@/components/LegalRich';
import { TERMS_DICTS, TERMS_LINK_LABELS } from '@/lib/i18n/terms-dict';

type Loc = 'es' | 'en' | 'pt' | 'ja';

export default function TermsContent() {
  const { locale } = useI18n();
  const loc: Loc = (['es', 'en', 'pt', 'ja'] as const).includes(locale as Loc) ? (locale as Loc) : 'es';
  const doc = TERMS_DICTS[loc];
  const L = TERMS_LINK_LABELS[loc];
  return (
    <LegalShell
      doc={doc}
      labels={{ privacy: L.privacy, account: L.account, refunds: L.refunds, contact: L.contact }}
      footer={[
        { href: '/refunds', label: L.refunds },
        { href: '/privacy', label: L.privacy },
        { href: '/account', label: L.account },
        { href: '/ai', label: L.ai },
      ]}
    />
  );
}