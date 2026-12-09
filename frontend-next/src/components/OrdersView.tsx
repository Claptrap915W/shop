'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import Pagination from '@/components/ui/Pagination';
import { useAuth } from '@/context/AuthContext';
import { resolveAppLocale } from '@/i18n/config';
import {
  ORDERS_PAGE_SIZE,
  fetchOrders,
  formatDateTime,
  formatPrice,
  toOrdersHref,
} from '@/lib/api';
import type { OrderSummary, PaginatedResponse } from '@/types/api';

const SKELETON_ROWS = [1, 2, 3] as const;

function parsePositivePage(raw: string | null): number {
  if (!raw) return 1;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function OrdersSkeleton({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div aria-label={ariaLabel} className="mt-8 animate-pulse space-y-4">
      {SKELETON_ROWS.map((row) => (
        <div
          key={row}
          className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-5 w-48 rounded bg-muted" />
              <div className="h-3.5 w-36 rounded bg-muted" />
            </div>
            <div className="flex items-center gap-4">
              <div className="h-6 w-24 rounded bg-muted" />
              <div className="h-5 w-16 rounded bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface OrdersFetchState {
  loadedKey: string | null;
  data: PaginatedResponse<OrderSummary> | null;
  status: number | null;
  error: string | null;
}

export default function OrdersView() {
  const t = useTranslations('Orders');
  const tCommon = useTranslations('Common');
  const locale = resolveAppLocale(useLocale());
  const searchParams = useSearchParams();
  const { refreshProfile } = useAuth();

  const currentPage = parsePositivePage(searchParams.get('page'));
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${currentPage}:${reloadTick}`;

  const [state, setState] = useState<OrdersFetchState>({
    loadedKey: null,
    data: null,
    status: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      const result = await fetchOrders(currentPage, controller.signal);
      if (!active || controller.signal.aborted) {
        return;
      }

      if (result.status === 401 || result.status === 403) {
        await refreshProfile();
        return;
      }

      setState({
        loadedKey: requestKey,
        data: result.data,
        status: result.status,
        error: result.error,
      });
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [currentPage, requestKey, refreshProfile]);

  const isLoading = state.loadedKey !== requestKey;
  const orders = state.data?.results ?? [];
  const totalCount = state.data?.count ?? 0;

  return (
    <>
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t('eyebrow')}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('heading')}
          </h1>
          {!isLoading && !state.error && state.data && (
            <span className="text-sm font-medium text-muted-foreground">
              {t('totalCount', { count: totalCount })}
            </span>
          )}
        </div>
      </header>

      {isLoading ? (
        <OrdersSkeleton ariaLabel={t('skeletonAria')} />
      ) : state.status === 404 && currentPage > 1 ? (
        <section
          aria-label={t('pageNotFoundAria')}
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            {t('pageNotFoundTitle', { page: currentPage })}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('pageNotFoundDescription')}
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/orders" variant="secondary" size="md">
              {t('backToPageOne')}
            </ButtonLink>
          </div>
        </section>
      ) : state.error || !state.data ? (
        <div className="mt-8 space-y-4">
          <Alert>
            {t('loadError', { error: state.error ?? tCommon('unknownError') })}
          </Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            {tCommon('retry')}
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <section
          aria-label={t('emptyAria')}
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            {t('emptyTitle')}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('emptyDescription')}
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/products" size="lg">
              {tCommon('startShopping')}
            </ButtonLink>
          </div>
        </section>
      ) : (
        <>
          <section aria-label={t('listAria')} className="mt-8 space-y-4">
            {orders.map((order) => (
              <Link
                key={order.order_no}
                href={`/orders/${encodeURIComponent(order.order_no)}`}
                className="block rounded-2xl border border-border bg-surface p-5 shadow-sm transition-colors hover:border-primary sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base font-bold text-foreground">
                        {order.order_no}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t('placedAt', {
                        date: formatDateTime(order.created_at, locale),
                      })}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-6 border-t border-border pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-muted-foreground">
                        {t('orderTotal')}
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-foreground">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">
                      {t('viewDetails')}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </section>

          <Pagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={ORDERS_PAGE_SIZE}
            buildHref={toOrdersHref}
            ariaLabel={t('paginationAria')}
            unitLabel={t('paginationUnit')}
          />
        </>
      )}
    </>
  );
}
