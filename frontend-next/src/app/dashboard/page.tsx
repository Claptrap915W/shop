import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import DashboardView from '@/components/DashboardView';
import RequireAuth from '@/components/RequireAuth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('dashboardTitle'),
    description: t('dashboardDescription'),
  };
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <DashboardView />
      </RequireAuth>
    </main>
  );
}
