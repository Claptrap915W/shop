import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import OrdersView from '@/components/OrdersView';
import RequireAuth from '@/components/RequireAuth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('ordersTitle'),
    description: t('ordersDescription'),
  };
}

function OrdersPageFallback({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div aria-label={ariaLabel} className="animate-pulse space-y-4">
      <div className="space-y-3 border-b border-border pb-6">
        <div className="h-3.5 w-24 rounded bg-muted" />
        <div className="h-8 w-40 rounded bg-muted" />
      </div>
      <div className="h-24 rounded-2xl border border-border bg-surface" />
      <div className="h-24 rounded-2xl border border-border bg-surface" />
    </div>
  );
}

export default async function OrdersPage() {
  const t = await getTranslations('Orders');

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <Suspense
          fallback={<OrdersPageFallback ariaLabel={t('skeletonAria')} />}
        >
          <OrdersView />
        </Suspense>
      </RequireAuth>
    </main>
  );
}
