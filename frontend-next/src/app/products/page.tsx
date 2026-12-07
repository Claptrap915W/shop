import type { Metadata } from 'next';
import Link from 'next/link';
import ProductFilters from '@/components/ProductFilters';
import Pagination from '@/components/ui/Pagination';
import ProductCard from '@/components/ui/ProductCard';
import {
  fetchCategories,
  fetchProducts,
  PRODUCTS_PAGE_SIZE,
  toProductsHref,
} from '@/lib/api';
import type { CategoryNode } from '@/types/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '全部商品',
  description: '依分類、關鍵字、價格區間探索 NOVA Shop 全部上架服飾商品。',
};

type SearchParamValue = string | string[] | undefined;

interface ProductsPageProps {
  searchParams: Promise<Record<string, SearchParamValue>>;
}

function getSingleParam(value: SearchParamValue): string {
  if (Array.isArray(value)) {
    return value[0]?.trim() ?? '';
  }
  return value?.trim() ?? '';
}

function parsePageParam(value: SearchParamValue): number {
  const raw = getSingleParam(value);
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return parsed;
}

function findCategoryName(
  categories: CategoryNode[],
  slug: string,
): string | null {
  if (!slug) return null;
  for (const root of categories) {
    if (root.slug === slug) return root.name;
    for (const child of root.children) {
      if (child.slug === slug) return child.name;
    }
  }
  return slug;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolvedParams = await searchParams;
  const category = getSingleParam(resolvedParams.category);
  const q = getSingleParam(resolvedParams.q);
  const min = getSingleParam(resolvedParams.min);
  const max = getSingleParam(resolvedParams.max);
  const page = parsePageParam(resolvedParams.page);

  const [categoriesResult, productsResult] = await Promise.all([
    fetchCategories(),
    fetchProducts({ category, q, min, max, page }),
  ]);

  const categories = categoriesResult.data ?? [];
  const isNotFound = productsResult.status === 404;
  const hasApiError = Boolean(productsResult.error) && !isNotFound;
  const products = isNotFound ? [] : (productsResult.data?.results ?? []);
  const totalCount = isNotFound ? 0 : (productsResult.data?.count ?? 0);

  const activeCategoryName = findCategoryName(categories, category);
  const hasAnyFilter = Boolean(category || q || min || max);

  const filterChips: { label: string; href: string }[] = [];
  if (category) {
    filterChips.push({
      label: `分類：${activeCategoryName ?? category}`,
      href: toProductsHref({ q, min, max, page: 1 }),
    });
  }
  if (q) {
    filterChips.push({
      label: `關鍵字：${q}`,
      href: toProductsHref({ category, min, max, page: 1 }),
    });
  }
  if (min) {
    filterChips.push({
      label: `最低 HK$ ${min}`,
      href: toProductsHref({ category, q, max, page: 1 }),
    });
  }
  if (max) {
    filterChips.push({
      label: `最高 HK$ ${max}`,
      href: toProductsHref({ category, q, min, page: 1 }),
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Catalog
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            {activeCategoryName ? activeCategoryName : '全部商品'}
          </h1>
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            共 {totalCount} 件商品
          </span>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <ProductFilters
          key={`${category}|${q}|${min}|${max}`}
          categories={categories}
          selectedCategory={category}
          initialQ={q}
          initialMin={min}
          initialMax={max}
        />

        <section aria-label="商品搜尋結果">
          {hasAnyFilter && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {filterChips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <span>{chip.label}</span>
                  <span aria-hidden="true" className="text-zinc-400">
                    ×
                  </span>
                </Link>
              ))}
              <Link
                href="/products"
                className="text-xs font-medium text-zinc-600 underline underline-offset-4 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
              >
                重設條件
              </Link>
            </div>
          )}

          {hasApiError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              無法取得商品清單（{productsResult.error}），請確認後端 API 服務是否已啟動。
            </div>
          )}

          {isNotFound && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
              <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                頁碼超出範圍
              </p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                目前條件下找不到此頁內容，請回到第 1 頁重新瀏覽。
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href={toProductsHref({ category, q, min, max, page: 1 })}
                  className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  回到第 1 頁
                </Link>
              </div>
            </div>
          )}

          {!hasApiError && !isNotFound && products.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
              <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                找不到符合條件的商品
              </p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                請嘗試更換關鍵字、放寬價格區間，或回到全部商品重新瀏覽。
              </p>
              <div className="mt-6 flex justify-center">
                <Link
                  href="/products"
                  className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  瀏覽全部商品
                </Link>
              </div>
            </div>
          )}

          {!hasApiError && !isNotFound && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    eager={index === 0}
                  />
                ))}
              </div>

              <Pagination
                currentPage={page}
                totalCount={totalCount}
                pageSize={PRODUCTS_PAGE_SIZE}
                buildHref={(targetPage) =>
                  toProductsHref({ category, q, min, max, page: targetPage })
                }
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
