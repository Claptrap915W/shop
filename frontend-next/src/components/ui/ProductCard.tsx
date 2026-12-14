import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { FavouriteButton } from '@/components/ui/FavouriteButton';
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
  const t = useTranslations('Common');
  const imgSrc = toProxyMediaPath(product.image);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
        <Link
          href={`/products/${product.slug}`}
          className="relative block h-full w-full"
        >
          {imgSrc ? (
            <Image
              src={imgSrc}
              alt={product.name}
              fill
              loading={eager ? 'eager' : undefined}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground/70">
              {t('noImage')}
            </div>
          )}
        </Link>
        <div className="absolute top-3 right-3 z-10">
          <FavouriteButton
            productId={product.id}
            productName={product.name}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        {product.category && (
          <Link
            href={`/products?category=${encodeURIComponent(product.category.slug)}`}
            className="self-start rounded-full bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {product.category.name}
          </Link>
        )}

        <h3 className="mt-2 line-clamp-2 text-base font-semibold text-foreground">
          <Link
            href={`/products/${product.slug}`}
            className="transition-colors hover:text-muted-foreground"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-auto pt-3 text-sm font-semibold text-foreground">
          {formatPrice(product.base_price)}
        </p>
      </div>
    </article>
  );
}
