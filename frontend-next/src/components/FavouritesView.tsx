'use client';

import { useCallback, useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import ProductCard from '@/components/ui/ProductCard';
import { useAuth } from '@/context/AuthContext';
import { fetchFavourites } from '@/lib/api';
import type { ProductListItem } from '@/types/api';

const SKELETON_CARDS = [1, 2, 3] as const;

function FavouritesSkeleton() {
  return (
    <div
      aria-label="載入收藏清單中"
      className="mt-8 grid animate-pulse grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {SKELETON_CARDS.map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <div className="aspect-square w-full bg-muted" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-16 rounded-full bg-muted" />
            <div className="h-5 w-3/4 rounded bg-muted" />
            <div className="h-4 w-24 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FavouritesView() {
  const { favouriteIds, refreshProfile } = useAuth();
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavourites = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const result = await fetchFavourites();
    if (result.status === 401 || result.status === 403) {
      await refreshProfile();
      return;
    }
    if (result.data) {
      setItems(result.data);
    } else {
      setError(result.error ?? '無法取得收藏清單');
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
      } else {
        setError(result.error ?? '無法取得收藏清單');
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
          Favourites
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            我的收藏
          </h1>
          {!isLoading && !error && (
            <span className="text-sm font-medium text-muted-foreground">
              共 {visibleItems.length} 件收藏商品
            </span>
          )}
        </div>
      </header>

      {isLoading ? (
        <FavouritesSkeleton />
      ) : error ? (
        <div className="mt-8 space-y-4">
          <Alert>
            無法取得收藏清單（{error}），請確認後端 API 服務是否已啟動。
          </Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void loadFavourites()}
          >
            重新整理
          </Button>
        </div>
      ) : visibleItems.length === 0 ? (
        <section
          aria-label="空收藏清單提示"
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            目前還沒有收藏的商品
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            瀏覽商品目錄或商品詳情頁時，點擊愛心圖示即可將喜愛的單品加入收藏清單。
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/products" size="lg">
              去逛逛
            </ButtonLink>
          </div>
        </section>
      ) : (
        <section aria-label="收藏商品列表" className="mt-8">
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
