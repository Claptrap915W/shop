import type { Metadata } from 'next';
import { Suspense } from 'react';
import OrdersView from '@/components/OrdersView';
import RequireAuth from '@/components/RequireAuth';

export const metadata: Metadata = {
  title: '歷史訂單',
  description: '查詢你在 NOVA Shop 的所有歷史訂單狀態與消費紀錄。',
};

function OrdersPageFallback() {
  return (
    <div aria-label="載入訂單列表中" className="animate-pulse space-y-4">
      <div className="space-y-3 border-b border-border pb-6">
        <div className="h-3.5 w-24 rounded bg-muted" />
        <div className="h-8 w-40 rounded bg-muted" />
      </div>
      <div className="h-24 rounded-2xl border border-border bg-surface" />
      <div className="h-24 rounded-2xl border border-border bg-surface" />
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <Suspense fallback={<OrdersPageFallback />}>
          <OrdersView />
        </Suspense>
      </RequireAuth>
    </main>
  );
}
