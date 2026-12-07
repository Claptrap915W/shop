import Image from 'next/image';
import Link from 'next/link';
import { formatPrice, toProxyMediaPath } from '@/lib/api';
import type { ProductListItem } from '@/types/api';

interface ProductCardProps {
  product: ProductListItem;
  eager?: boolean;
}

export default function ProductCard({
  product,
  eager = false,
}: ProductCardProps) {
  const imgSrc = toProxyMediaPath(product.image);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800"
      >
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={product.name}
            fill
            loading={eager ? 'eager' : undefined}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-zinc-400">
            暫無圖片
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <Link
            href={`/products?category=${encodeURIComponent(product.category.slug)}`}
            className="self-start rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            {product.category.name}
          </Link>
        )}

        <h3 className="mt-2 line-clamp-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors hover:text-zinc-600 dark:hover:text-zinc-300"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-auto pt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {formatPrice(product.base_price)}
        </p>
      </div>
    </article>
  );
}
