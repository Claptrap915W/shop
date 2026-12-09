import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import FavouritesView from '@/components/FavouritesView';
import RequireAuth from '@/components/RequireAuth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('favouritesTitle'),
    description: t('favouritesDescription'),
  };
}

export default function FavouritesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <FavouritesView />
      </RequireAuth>
    </main>
  );
}
