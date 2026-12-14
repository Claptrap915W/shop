'use client';

import { Loader2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import ProductGallery, { type GalleryImage } from '@/components/ProductGallery';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FavouriteButton } from '@/components/ui/FavouriteButton';
import { useCart } from '@/context/CartContext';
import { formatPrice, toProxyMediaPath } from '@/lib/api';
import type {
  ProductColor,
  ProductDetail,
  ProductVariant,
} from '@/types/api';

interface ProductVariantSelectorProps {
  product: ProductDetail;
}

type CartFeedback =
  | { type: 'success' }
  | { type: 'conflict'; available: number }
  | { type: 'error'; message: string }
  | null;

const SIZE_ORDER: readonly string[] = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  '2XL',
  '3XL',
];

function sortSizes(variants: ProductVariant[]): ProductVariant[] {
  return [...variants].sort((a, b) => {
    const idxA = SIZE_ORDER.indexOf(a.size);
    const idxB = SIZE_ORDER.indexOf(b.size);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.size.localeCompare(b.size);
  });
}

function getUniqueColors(variants: ProductVariant[]): ProductColor[] {
  const seen = new Set<number>();
  const colors: ProductColor[] = [];
  for (const variant of variants) {
    if (!seen.has(variant.color.id)) {
      seen.add(variant.color.id);
      colors.push(variant.color);
    }
  }
  return colors;
}

function buildGalleryImages(
  product: ProductDetail,
  selectedColorId: number | null,
): GalleryImage[] {
  if (selectedColorId !== null) {
    const colorMatched = [...product.images]
      .filter((img) => img.color?.id === selectedColorId)
      .sort((a, b) => a.display_order - b.display_order || a.id - b.id);

    const resolvedColorImages: GalleryImage[] = [];
    for (const img of colorMatched) {
      const src = toProxyMediaPath(img.image);
      if (src) {
        resolvedColorImages.push({
          id: `img-${img.id}`,
          src,
          alt: img.alt_text || product.name,
        });
      }
    }
    if (resolvedColorImages.length > 0) {
      return resolvedColorImages;
    }
  }

  const mainSrc = toProxyMediaPath(product.image);
  if (mainSrc) {
    return [
      {
        id: 'main',
        src: mainSrc,
        alt: product.name,
      },
    ];
  }

  const untagged = [...product.images]
    .filter((img) => img.color === null)
    .sort((a, b) => a.display_order - b.display_order || a.id - b.id);

  const resolvedUntagged: GalleryImage[] = [];
  for (const img of untagged) {
    const src = toProxyMediaPath(img.image);
    if (src) {
      resolvedUntagged.push({
        id: `img-${img.id}`,
        src,
        alt: img.alt_text || product.name,
      });
    }
  }
  return resolvedUntagged;
}

function isOutOfStock(variant: ProductVariant): boolean {
  return variant.stock === 0 || !variant.in_stock;
}

export default function ProductVariantSelector({
  product,
}: ProductVariantSelectorProps) {
  const t = useTranslations('ProductVariantSelector');
  const tCommon = useTranslations('Common');
  const { addItem } = useCart();
  const colors = getUniqueColors(product.variants);
  const initialColorId =
    product.current_variant?.color.id ?? colors[0]?.id ?? null;

  const [selectedColorId, setSelectedColorId] = useState<number | null>(
    initialColorId,
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<CartFeedback>(null);

  const selectedColor =
    colors.find((color) => color.id === selectedColorId) ?? null;

  const colorVariants =
    selectedColorId !== null
      ? sortSizes(
          product.variants.filter(
            (variant) => variant.color.id === selectedColorId,
          ),
        )
      : [];

  const selectedVariant =
    selectedSize !== null
      ? (colorVariants.find((variant) => variant.size === selectedSize) ??
        null)
      : null;

  const galleryImages = buildGalleryImages(product, selectedColorId);

  const hasVariants = product.variants.length > 0;
  const allOutOfStock =
    hasVariants && product.variants.every(isOutOfStock);
  const colorAllOutOfStock =
    colorVariants.length > 0 && colorVariants.every(isOutOfStock);

  const canAddToCart = Boolean(
    selectedVariant && !isOutOfStock(selectedVariant),
  );

  function handleSelectColor(colorId: number) {
    setSelectedColorId(colorId);
    setSelectedSize(null);
    setFeedback(null);
  }

  function handleSelectSize(size: string) {
    setSelectedSize(size);
    setFeedback(null);
  }

  async function handleAddToCart() {
    if (!selectedVariant || isOutOfStock(selectedVariant) || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const result = await addItem(selectedVariant.id, 1);
    setIsSubmitting(false);

    if (!result.error) {
      setFeedback({ type: 'success' });
      return;
    }

    if (result.status === 409 && result.conflict) {
      setFeedback({
        type: 'conflict',
        available: result.conflict.available,
      });
      return;
    }

    setFeedback({
      type: 'error',
      message: result.error,
    });
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
      {/* 左側：商品圖片與縮圖切換 */}
      <ProductGallery
        key={selectedColorId ?? 'default'}
        images={galleryImages}
      />

      {/* 右側：商品資訊、規格選擇器與加入購物車 */}
      <div className="flex flex-col space-y-6">
        <div className="space-y-3">
          {product.category && (
            <Link
              href={`/products?category=${encodeURIComponent(product.category.slug)}`}
              className="inline-block rounded-full bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {product.category.name}
            </Link>
          )}

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-2xl font-bold text-foreground">
              {formatPrice(
                selectedVariant ? selectedVariant.price : product.base_price,
              )}
            </p>
            {selectedVariant && (
              <span className="text-xs text-muted-foreground">
                {tCommon('skuLabel', { sku: selectedVariant.sku })}
              </span>
            )}
          </div>
        </div>

        {!hasVariants ? (
          <Alert variant="info">{t('noVariants')}</Alert>
        ) : (
          <div className="space-y-6">
            {/* 顏色選擇 */}
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('colorLabel')}
                <span className="font-semibold text-foreground">
                  {selectedColor?.name ?? t('notSelected')}
                </span>
              </p>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {colors.map((color) => {
                  const isSelected = color.id === selectedColorId;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => handleSelectColor(color.id)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-colors ${
                        isSelected
                          ? 'border-primary bg-muted font-semibold text-foreground'
                          : 'border-input bg-surface text-muted-foreground hover:border-primary hover:text-foreground'
                      }`}
                    >
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-input"
                        style={{ backgroundColor: color.hex_code }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 尺寸選擇 */}
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                {t('sizeLabel')}
                <span className="font-semibold text-foreground">
                  {selectedSize ?? t('selectSizePlaceholder')}
                </span>
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {colorVariants.map((variant) => {
                  const outOfStock = isOutOfStock(variant);
                  const isSelected = variant.size === selectedSize;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleSelectSize(variant.size)}
                      aria-pressed={isSelected}
                      className={`min-w-12 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                        outOfStock
                          ? 'cursor-not-allowed border-border bg-muted/50 text-muted-foreground/70 line-through'
                          : isSelected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-input bg-surface text-foreground hover:border-primary hover:bg-muted'
                      }`}
                    >
                      {variant.size}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3">
                {allOutOfStock ? (
                  <p className="text-sm font-medium text-destructive">
                    {t('allOutOfStock')}
                  </p>
                ) : colorAllOutOfStock ? (
                  <p className="text-sm font-medium text-destructive">
                    {t('colorOutOfStock')}
                  </p>
                ) : !selectedVariant ? (
                  <p className="text-sm text-muted-foreground">
                    {t('selectSizeHint')}
                  </p>
                ) : selectedVariant.stock <= 3 ? (
                  <p className="text-sm font-medium text-destructive">
                    {t('lowStock', { stock: selectedVariant.stock })}
                  </p>
                ) : (
                  <p className="text-sm font-medium text-accent">
                    {t('inStock', { stock: selectedVariant.stock })}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 加入購物車與收藏按鈕 */}
        <div className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              size="lg"
              disabled={!canAddToCart || isSubmitting}
              onClick={() => void handleAddToCart()}
              className="flex-1"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShoppingBag className="size-4" aria-hidden="true" />
              )}
              <span>
                {allOutOfStock
                  ? t('soldOutButton')
                  : isSubmitting
                    ? t('addingButton')
                    : t('addToCartButton')}
              </span>
            </Button>
            <FavouriteButton
              productId={product.id}
              productName={product.name}
              showLabel
            />
          </div>

          {feedback?.type === 'success' && (
            <Alert
              variant="success"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <span className="font-medium">{t('addedSuccess')}</span>
              <Link
                href="/cart"
                className="font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
              >
                {t('goToCartArrow')}
              </Link>
            </Alert>
          )}

          {feedback?.type === 'conflict' && (
            <Alert className="flex flex-wrap items-center justify-between gap-2 font-medium">
              <span>
                {t('stockConflict', { available: feedback.available })}
              </span>
              <Link
                href="/cart"
                className="shrink-0 underline underline-offset-4"
              >
                {t('goToCart')}
              </Link>
            </Alert>
          )}

          {feedback?.type === 'error' && (
            <Alert>{t('addFailed', { message: feedback.message })}</Alert>
          )}
        </div>

        {/* 商品說明 */}
        <div className="border-t border-border pt-6">
          <h2 className="text-sm font-semibold text-foreground">
            {t('descriptionHeading')}
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {product.description?.trim() || t('noDescription')}
          </p>
        </div>
      </div>
    </div>
  );
}
