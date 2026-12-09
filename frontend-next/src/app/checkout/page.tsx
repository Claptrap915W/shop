import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import CheckoutView from '@/components/CheckoutView';
import RequireAuth from '@/components/RequireAuth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('checkoutTitle'),
    description: t('checkoutDescription'),
  };
}

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <CheckoutView />
      </RequireAuth>
    </main>
  );
}
