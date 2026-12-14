import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import CategoryMarquee from '@/components/CategoryMarquee';
import HeroCarousel from '@/components/HeroCarousel';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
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

  const products = productsResult.data?.results ?? [];
  const heroProducts = products.slice(0, 3);
  const categories = categoriesResult.data ?? [];

  return (
    <main className="w-full space-y-14 pb-12 pt-6 sm:space-y-16 sm:pb-16 sm:pt-10">
      {/* 1. 左右分欄商品自動輪播 */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {productsResult.error ? (
          <section
            aria-label={t('heroAria')}
            className="rounded-3xl border border-border bg-nav px-6 py-10 sm:px-10 sm:py-12"
          >
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t('heroFallbackTitle')}
            </h1>
            <Alert className="mt-4">
              {t('loadError', { error: productsResult.error })}
            </Alert>
            <ButtonLink href="/about" variant="secondary" className="mt-6">
              <span>{t('aboutCta')}</span>
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
          </section>
        ) : heroProducts.length === 0 ? (
          <section
            aria-label={t('heroAria')}
            className="rounded-3xl border border-dashed border-border bg-muted/50 px-6 py-12 text-center sm:px-10"
          >
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('emptyTitle')}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              {t('emptyDescription')}
            </p>
            <ButtonLink href="/about" variant="secondary" className="mt-6">
              <span>{t('aboutCta')}</span>
              <ArrowRight aria-hidden="true" />
            </ButtonLink>
          </section>
        ) : (
          <HeroCarousel products={heroProducts} />
        )}
      </div>

      {/* 2. 暖金分類跑馬燈 */}
      <CategoryMarquee categories={categories} />

      {/* 3. About Nova 品牌宣言 */}
      <section
        aria-label={t('aboutAria')}
        className="mx-auto w-full max-w-6xl px-4 sm:px-6"
      >
        <div className="rounded-3xl border border-border bg-muted/50 px-6 py-12 text-center sm:px-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {t('aboutEyebrow')}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('aboutTagline')}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t('aboutDescription')}
          </p>
          <ButtonLink
            href="/about"
            variant="secondary"
            size="md"
            className="mt-7"
          >
            <span>{t('aboutCta')}</span>
            <ArrowRight aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>

      {/* 4. 精選上架商品格（3:4 直式） */}
      <section
        aria-label={t('featuredAria')}
        className="mx-auto w-full max-w-6xl px-4 sm:px-6"
      >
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
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. 購物保障 */}
      <section
        aria-label={t('serviceAria')}
        className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 sm:grid-cols-3 sm:px-6"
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
