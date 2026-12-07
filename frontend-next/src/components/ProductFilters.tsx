'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { toProductsHref } from '@/lib/api';
import type { CategoryNode } from '@/types/api';

interface ProductFiltersProps {
  categories: CategoryNode[];
  selectedCategory: string;
  initialQ: string;
  initialMin: string;
  initialMax: string;
}

export default function ProductFilters({
  categories,
  selectedCategory,
  initialQ,
  initialMin,
  initialMax,
}: ProductFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);

  const hasActiveFilter = Boolean(
    selectedCategory || initialQ || initialMin || initialMax,
  );

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    router.push(
      toProductsHref({
        category: selectedCategory,
        q,
        min,
        max,
        page: 1,
      }),
    );
  }

  function handleReset() {
    setQ('');
    setMin('');
    setMax('');
    router.push('/products');
  }

  return (
    <aside
      aria-label="商品篩選條件"
      className="space-y-6 rounded-2xl border border-border bg-surface p-5"
    >
      {/* 關鍵字與價格區間表單 */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="filter-q"
            className="block text-xs font-semibold uppercase tracking-wider text-foreground"
          >
            關鍵字搜尋
          </label>
          <input
            id="filter-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="名稱、顏色、尺寸、SKU..."
            className="mt-2 w-full rounded-xl border border-input bg-muted/50 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-foreground">
            價格區間（HK$）
          </span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              placeholder="最低價"
              aria-label="最低價格"
              className="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              placeholder="最高價"
              aria-label="最高價格"
              className="w-full rounded-xl border border-input bg-muted/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            className="w-full rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85"
          >
            套用篩選
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="w-full rounded-full border border-input px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              清除篩選
            </button>
          )}
        </div>
      </form>

      {/* 分類樹導覽 */}
      <div className="border-t border-border pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
          商品分類
        </h2>

        <ul className="mt-3 space-y-1">
          <li>
            <Link
              href={toProductsHref({
                q: initialQ,
                min: initialMin,
                max: initialMax,
                page: 1,
              })}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                selectedCategory === ''
                  ? 'bg-primary font-semibold text-primary-foreground'
                  : 'text-foreground hover:bg-muted'
              }`}
            >
              <span>全部分類</span>
            </Link>
          </li>

          {categories.map((cat) => {
            const isRootSelected = selectedCategory === cat.slug;
            return (
              <li key={cat.id} className="space-y-1">
                <Link
                  href={toProductsHref({
                    category: cat.slug,
                    q: initialQ,
                    min: initialMin,
                    max: initialMax,
                    page: 1,
                  })}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                    isRootSelected
                      ? 'bg-primary font-semibold text-primary-foreground'
                      : 'font-medium text-foreground hover:bg-muted'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-xs ${
                      isRootSelected
                        ? 'text-primary-foreground opacity-70'
                        : 'text-muted-foreground/70'
                    }`}
                  >
                    {cat.total_product_count}
                  </span>
                </Link>

                {cat.children.length > 0 && (
                  <ul className="ml-3 space-y-1 border-l border-border pl-3">
                    {cat.children.map((child) => {
                      const isChildSelected = selectedCategory === child.slug;
                      return (
                        <li key={child.id}>
                          <Link
                            href={toProductsHref({
                              category: child.slug,
                              q: initialQ,
                              min: initialMin,
                              max: initialMax,
                              page: 1,
                            })}
                            className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition-colors ${
                              isChildSelected
                                ? 'bg-primary font-semibold text-primary-foreground'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            }`}
                          >
                            <span>{child.name}</span>
                            <span
                              className={`text-xs ${
                                isChildSelected
                                  ? 'text-primary-foreground opacity-70'
                                  : 'text-muted-foreground/70'
                              }`}
                            >
                              {child.sub_product_count}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
