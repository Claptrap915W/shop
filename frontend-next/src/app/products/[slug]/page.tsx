import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { cache } from 'react';
import ProductVariantSelector from '@/components/ProductVariantSelector';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
import { fetchProductDetail } from '@/lib/api';

export const dynamic = 'force-dynamic';

const getProductDetail = cache((slug: string) => fetchProductDetail(slug));

export async function generateMetadata({
  params,
}: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const [{ slug }, t] = await Promise.all([
    params,
    getTranslations('ProductDetailPage'),
  ]);
  const result = await getProductDetail(slug);

  if (result.status === 404) {
    return {
      title: t('notFoundTitle'),
    };
  }

  if (!result.data) {
    return {
      title: t('fallbackTitle'),
    };
  }

  return {
    title: result.data.name,
    description:
      result.data.description?.trim() ||
      t('fallbackDescription', { name: result.data.name }),
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<'/products/[slug]'>) {
  const [{ slug }, t, tCommon] = await Promise.all([
    params,
    getTranslations('ProductDetailPage'),
    getTranslations('Common'),
  ]);
  const result = await getProductDetail(slug);

  if (result.status === 404) {
    notFound();
  }

  const product = result.data;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <nav
        aria-label={t('breadcrumbAria')}
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-foreground">
          {t('home')}
        </Link>
        <span aria-hidden="true" className="text-muted-foreground/70">
          /
        </span>
        <Link
          href="/products"
          className="transition-colors hover:text-foreground"
        >
          {t('catalog')}
        </Link>
        {product?.category && (
          <>
            <span aria-hidden="true" className="text-muted-foreground/70">
              /
            </span>
            <Link
              href={`/products?category=${encodeURIComponent(product.category.slug)}`}
              className="transition-colors hover:text-foreground"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span aria-hidden="true" className="text-muted-foreground/70">
          /
        </span>
        <span aria-current="page" className="font-medium text-foreground">
          {product?.name ?? t('fallbackTitle')}
        </span>
      </nav>

      {result.error || !product ? (
        <div className="space-y-4">
          <Alert>
            {t('loadError', { error: result.error ?? tCommon('unknownError') })}
          </Alert>
          <ButtonLink href="/products" variant="secondary">
            {t('backToAll')}
          </ButtonLink>
        </div>
      ) : (
        <ProductVariantSelector product={product} />
      )}
    </main>
  );
}
