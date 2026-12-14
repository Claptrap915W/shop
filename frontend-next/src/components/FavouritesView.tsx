'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import ProductCard from '@/components/ui/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/AuthContext';
import { fetchFavourites } from '@/lib/api';
import type { ProductListItem } from '@/types/api';

const SKELETON_CARDS = [1, 2, 3] as const;

function FavouritesSkeleton({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div
      aria-label={ariaLabel}
      className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {SKELETON_CARDS.map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <Skeleton className="aspect-[3/4] w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-16 rounded-full" />
            <Skeleton className="h-5 w-3/4 rounded" />
            <Skeleton className="h-4 w-24 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FavouritesView() {
  const t = useTranslations('Favourites');
  const tCommon = useTranslations('Common');
  const { favouriteIds, refreshProfile } = useAuth();
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  const loadFavourites = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setHasError(false);
    const result = await fetchFavourites();
    if (result.status === 401 || result.status === 403) {
      await refreshProfile();
      return;
    }
    if (result.data) {
      setItems(result.data);
    } else {
      setError(result.error);
      setHasError(true);
    }
    setIsLoading(false);
  }, [refreshProfile]);

  useEffect(() => {
    let active = true;

    async function fetchInitial() {
      const result = await fetchFavourites();
      if (!active) return;
      if (result.status === 401 || result.status === 403) {
        await refreshProfile();
        return;
      }
      if (result.data) {
        setItems(result.data);
        setError(null);
        setHasError(false);
      } else {
        setError(result.error);
        setHasError(true);
      }
      setIsLoading(false);
    }

    void fetchInitial();
    return () => {
      active = false;
    };
  }, [refreshProfile]);

  const visibleItems = items.filter((item) => favouriteIds.has(item.id));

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
          {!isLoading && !hasError && (
            <span className="text-sm font-medium text-muted-foreground">
              {t('totalCount', { count: visibleItems.length })}
            </span>
          )}
        </div>
      </header>

      {isLoading ? (
        <FavouritesSkeleton ariaLabel={t('skeletonAria')} />
      ) : hasError ? (
        <div className="mt-8 space-y-4">
          <Alert>
            {t('loadError', { error: error ?? t('loadFallbackError') })}
          </Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void loadFavourites()}
          >
            {tCommon('retry')}
          </Button>
        </div>
      ) : visibleItems.length === 0 ? (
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
        <section aria-label={t('listAria')} className="mt-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index < 3}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
