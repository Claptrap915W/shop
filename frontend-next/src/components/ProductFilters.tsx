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
      className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
    >
      {/* 關鍵字與價格區間表單 */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="filter-q"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
          >
            關鍵字搜尋
          </label>
          <input
            id="filter-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="名稱、顏色、尺寸、SKU..."
            className="mt-2 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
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
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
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
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="submit"
            className="w-full rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            套用篩選
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="w-full rounded-full border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              清除篩選
            </button>
          )}
        </div>
      </form>

      {/* 分類樹導覽 */}
      <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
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
                  ? 'bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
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
                      ? 'bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`text-xs ${
                      isRootSelected
                        ? 'text-zinc-300 dark:text-zinc-600'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {cat.total_product_count}
                  </span>
                </Link>

                {cat.children.length > 0 && (
                  <ul className="ml-3 space-y-1 border-l border-zinc-200 pl-3 dark:border-zinc-800">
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
                                ? 'bg-zinc-900 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900'
                                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                            }`}
                          >
                            <span>{child.name}</span>
                            <span
                              className={`text-xs ${
                                isChildSelected
                                  ? 'text-zinc-300 dark:text-zinc-600'
                                  : 'text-zinc-400 dark:text-zinc-500'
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
