import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import ProductFilters from '@/components/ProductFilters';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('productsTitle'),
    description: t('productsDescription'),
  };
}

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

  const [t, categoriesResult, productsResult] = await Promise.all([
    getTranslations('ProductsPage'),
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
      label: t('chipCategory', { name: activeCategoryName ?? category }),
      href: toProductsHref({ q, min, max, page: 1 }),
    });
  }
  if (q) {
    filterChips.push({
      label: t('chipKeyword', { q }),
      href: toProductsHref({ category, min, max, page: 1 }),
    });
  }
  if (min) {
    filterChips.push({
      label: t('chipMin', { min }),
      href: toProductsHref({ category, q, max, page: 1 }),
    });
  }
  if (max) {
    filterChips.push({
      label: t('chipMax', { max }),
      href: toProductsHref({ category, q, min, page: 1 }),
    });
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t('eyebrow')}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {activeCategoryName ? activeCategoryName : t('allProducts')}
          </h1>
          <span className="text-sm font-medium text-muted-foreground">
            {t('totalCount', { count: totalCount })}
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

        <section aria-label={t('resultsAria')}>
          {hasAnyFilter && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {filterChips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-input bg-muted/50 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <span>{chip.label}</span>
                  <span aria-hidden="true" className="text-muted-foreground/70">
                    ×
                  </span>
                </Link>
              ))}
              <Link
                href="/products"
                className="text-xs font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                {t('resetFilters')}
              </Link>
            </div>
          )}

          {hasApiError && (
            <Alert>
              {t('loadError', { error: productsResult.error ?? '' })}
            </Alert>
          )}

          {isNotFound && (
            <div className="rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-14 text-center">
              <p className="text-base font-semibold text-foreground">
                {t('pageOutOfRangeTitle')}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('pageOutOfRangeDescription')}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ButtonLink
                  href={toProductsHref({ category, q, min, max, page: 1 })}
                >
                  {t('backToPageOne')}
                </ButtonLink>
              </div>
            </div>
          )}

          {!hasApiError && !isNotFound && products.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-14 text-center">
              <p className="text-base font-semibold text-foreground">
                {t('emptyTitle')}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {t('emptyDescription')}
              </p>
              <div className="mt-6 flex justify-center">
                <ButtonLink href="/products">{t('browseAll')}</ButtonLink>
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
                ariaLabel={t('paginationAria')}
                unitLabel={t('paginationUnit')}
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
