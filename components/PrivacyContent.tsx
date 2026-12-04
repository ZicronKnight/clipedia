'use client';
import React from 'react';
import { useI18n } from '@/lib/i18n';
import { LegalShell } from '@/components/LegalRich';
import { PRIVACY_DICTS, PRIVACY_LINK_LABELS } from '@/lib/i18n/privacy-dict';

type Loc = 'es' | 'en' | 'pt' | 'ja';

export default function PrivacyContent() {
  const { locale } = useI18n();
  const loc: Loc = (['es', 'en', 'pt', 'ja'] as const).includes(locale as Loc) ? (locale as Loc) : 'es';
  const doc = PRIVACY_DICTS[loc];
  const L = PRIVACY_LINK_LABELS[loc];
  return (
    <LegalShell
      doc={doc}
      labels={L}
      footer={[
        { href: '/terms', label: L.terms },
        { href: '/refunds', label: L.refunds },
        { href: '/account', label: L.accountFooter },
        { href: '/ai', label: L.ai },
      ]}
    />
  );
}