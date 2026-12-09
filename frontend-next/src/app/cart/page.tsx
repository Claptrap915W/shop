import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import CartView from '@/components/CartView';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('cartTitle'),
    description: t('cartDescription'),
  };
}

export default function CartPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <CartView />
    </main>
  );
}
