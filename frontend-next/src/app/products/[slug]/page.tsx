import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import ProductVariantSelector from '@/components/ProductVariantSelector';
import { fetchProductDetail } from '@/lib/api';

export const dynamic = 'force-dynamic';

const getProductDetail = cache((slug: string) => fetchProductDetail(slug));

export async function generateMetadata({
  params,
}: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProductDetail(slug);

  if (result.status === 404) {
    return {
      title: '找不到商品',
    };
  }

  if (!result.data) {
    return {
      title: '商品詳情',
    };
  }

  return {
    title: result.data.name,
    description:
      result.data.description?.trim() ||
      `瀏覽 NOVA Shop「${result.data.name}」的顏色、尺寸與即時庫存。`,
  };
}

export default async function ProductDetailPage({
  params,
}: PageProps<'/products/[slug]'>) {
  const { slug } = await params;
  const result = await getProductDetail(slug);

  if (result.status === 404) {
    notFound();
  }

  const product = result.data;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <nav aria-label="麵包屑導覽" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">
          首頁
        </Link>
        <span aria-hidden="true" className="text-muted-foreground/70">
          /
        </span>
        <Link
          href="/products"
          className="transition-colors hover:text-foreground"
        >
          商品目錄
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
          {product?.name ?? '商品詳情'}
        </span>
      </nav>

      {result.error || !product ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            無法取得商品詳情（{result.error ?? '未知錯誤'}），請確認後端 API 服務是否已啟動。
          </div>
          <Link
            href="/products"
            className="inline-block rounded-full border border-input bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            返回全部商品
          </Link>
        </div>
      ) : (
        <ProductVariantSelector product={product} />
      )}
    </main>
  );
}
