import HomeClient from '@/components/HomeClient';
import { buildMetadata } from '@/lib/i18n/routes';

export const metadata = buildMetadata('es', 'home');export default function Page() {
  return <HomeClient />;
}
