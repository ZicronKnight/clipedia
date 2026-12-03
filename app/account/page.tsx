import type { Metadata } from 'next';
import BillingContent from '@/components/BillingContent';
export const metadata: Metadata = { title: 'Tu cuenta · Clipedia', robots: { index: false, follow: false } };
export default function Page() { return <BillingContent />; }