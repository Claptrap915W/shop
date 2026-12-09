import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/Alert';
import ProductCard from '@/components/ui/ProductCard';
import { fetchCategories, fetchProducts } from '@/lib/api';

export const dynamic = 'force-dynamic';

type HighlightKey = 'fastDelivery' | 'liveStock' | 'easyReturns';

const SERVICE_HIGHLIGHTS: readonly { key: HighlightKey; href: string }[] = [
  { key: 'fastDelivery', href: '/shipping' },
  { key: 'liveStock', href: '/products' },
  { key: 'easyReturns', href: '/faqs' },
];

export default async function HomePage() {
  const [t, productsResult, categoriesResult] = await Promise.all([
    getTranslations('HomePage'),
    fetchProducts({ page: 1 }),
    fetchCategories(),
  ]);

  const productsData = productsResult.data;
  const products = productsData?.results ?? [];
  const categories = categoriesResult.data ?? [];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
      {/* 固定深色主視覺，刻意不使用色票 */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 px-6 py-12 text-white shadow-sm sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-zinc-200">
              {t('seasonBadge')}
            </span>
            {productsData && (
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-200">
                {t('liveCountBadge', { count: productsData.count })}
              </span>
            )}
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
            {t('heroTitleLine1')}
            <br />
            {t('heroTitleLine2')}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {t('heroSubtitle')}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              {t('browseAllCta')}
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {t('aboutCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* 分類快速捷徑 */}
      {categories.length > 0 && (
        <section aria-label={t('categoriesAria')}>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {t('categoriesHeading')}
            </h2>
            <Link
              href="/products"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {t('allFiltersLink')}
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/products"
              className="rounded-full border border-primary bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85"
            >
              {t('allProductsPill')}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="inline-flex items-center gap-2 rounded-full border border-input bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary"
              >
                <span>{cat.name}</span>
                <span className="text-xs text-muted-foreground/70">
                  {cat.total_product_count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 精選上架商品 */}
      <section aria-label={t('featuredAria')}>
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t('featuredHeading')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('featuredSubtitle')}
            </p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground"
          >
            {t('viewAllLink')}
          </Link>
        </div>

        {productsResult.error && (
          <Alert className="mt-6">
            {t('loadError', { error: productsResult.error })}
          </Alert>
        )}

        {!productsResult.error && products.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/50 p-10 text-center">
            <p className="text-base font-medium text-foreground">
              {t('emptyTitle')}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('emptyDescription')}
            </p>
          </div>
        )}

        {!productsResult.error && products.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index === 0}
              />
            ))}
          </div>
        )}
      </section>

      {/* 購物保障 */}
      <section
        aria-label={t('serviceAria')}
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {SERVICE_HIGHLIGHTS.map((item) => (
          <div
            key={item.key}
            className="flex flex-col rounded-2xl border border-border bg-muted/50 p-6"
          >
            <h3 className="text-base font-semibold text-foreground">
              {t(`highlights.${item.key}.title`)}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              {t(`highlights.${item.key}.description`)}
            </p>
            <Link
              href={item.href}
              className="mt-4 self-start text-xs font-semibold text-foreground underline underline-offset-4 hover:text-muted-foreground"
            >
              {t(`highlights.${item.key}.cta`)}
            </Link>
          </div>
        ))}
      </section>
    </main>
  );
}
