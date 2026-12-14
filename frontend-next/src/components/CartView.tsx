'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/context/CartContext';
import { formatPrice, toProxyMediaPath } from '@/lib/api';
import type { CartItem } from '@/types/api';

const SKELETON_ROWS = [1, 2] as const;

type CartItemError =
  | { kind: 'conflict'; available: number }
  | { kind: 'update'; error: string }
  | { kind: 'remove'; error: string };

function CartSkeleton({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div
      aria-label={ariaLabel}
      className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]"
    >
      <div className="space-y-4">
        {SKELETON_ROWS.map((row) => (
          <div
            key={row}
            className="flex gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5"
          >
            <Skeleton className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28" />
            <div className="flex flex-1 flex-col justify-between space-y-3">
              <div className="space-y-2">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-3.5 w-2/3" />
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-28 rounded-lg" />
                <Skeleton className="h-5 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    </div>
  );
}

interface CartItemRowProps {
  item: CartItem;
  isMutating: boolean;
  isPending: boolean;
  error?: CartItemError;
  onUpdateQuantity: (variantId: number, nextQuantity: number) => void;
  onRemove: (variantId: number) => void;
}

function CartItemRow({
  item,
  isMutating,
  isPending,
  error,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const t = useTranslations('Cart');
  const tCommon = useTranslations('Common');
  const imgSrc = toProxyMediaPath(item.image);
  const isMinQuantity = item.quantity <= 1;

  const renderedError = error
    ? error.kind === 'conflict'
      ? t('stockConflict', { available: error.available })
      : error.kind === 'update'
        ? t('updateFailed', { error: error.error })
        : t('removeFailed', { error: error.error })
    : null;

  return (
    <article className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted sm:h-28 sm:w-28">
          {imgSrc ? (
            <Image
              src={imgSrc}
              alt={item.product_name}
              fill
              sizes="112px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground/70">
              {tCommon('noImage')}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">
                {item.product_name}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t('colorSizeMeta', {
                  color: item.color?.name ?? tCommon('singleColor'),
                  size: item.size,
                })}
              </p>
              <p className="text-xs text-muted-foreground/70">
                {tCommon('skuLabel', { sku: item.sku })}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-base font-bold text-foreground">
                {formatPrice(item.subtotal)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('unitPrice', { price: formatPrice(item.price) })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isMutating || isMinQuantity}
                  onClick={() =>
                    onUpdateQuantity(item.variant_id, item.quantity - 1)
                  }
                  aria-label={t('decreaseAria')}
                  title={
                    isMinQuantity ? t('decreaseMinTitle') : t('decreaseAria')
                  }
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
                    isMutating || isMinQuantity
                      ? 'cursor-not-allowed border-border bg-muted/50 text-muted-foreground/70'
                      : 'border-input bg-surface text-foreground hover:bg-muted'
                  }`}
                >
                  −
                </button>

                <span
                  aria-live="polite"
                  className="min-w-8 text-center text-sm font-semibold text-foreground"
                >
                  {isPending ? '...' : item.quantity}
                </span>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() =>
                    onUpdateQuantity(item.variant_id, item.quantity + 1)
                  }
                  aria-label={t('increaseAria')}
                  title={t('increaseAria')}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
                    isMutating
                      ? 'cursor-not-allowed border-border bg-muted/50 text-muted-foreground/70'
                      : 'border-input bg-surface text-foreground hover:bg-muted'
                  }`}
                >
                  +
                </button>
              </div>

              {isMinQuantity && (
                <span className="text-xs text-muted-foreground/70">
                  {t('minQtyHint')}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isMutating}
              onClick={() => onRemove(item.variant_id)}
              className="text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:text-muted-foreground/70"
            >
              {isPending ? t('removing') : t('remove')}
            </button>
          </div>
        </div>
      </div>

      {renderedError && (
        <Alert size="sm" className="mt-3 font-medium">
          {renderedError}
        </Alert>
      )}
    </article>
  );
}

interface CartSummaryProps {
  totalQuantity: number;
  totalPrice: string;
  isMutating: boolean;
  onCheckoutClick: () => void;
}

function CartSummary({
  totalQuantity,
  totalPrice,
  isMutating,
  onCheckoutClick,
}: CartSummaryProps) {
  const t = useTranslations('Cart');
  const tCommon = useTranslations('Common');

  return (
    <aside
      aria-label={t('summaryAria')}
      className="space-y-5 rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-24"
    >
      <h2 className="text-lg font-bold text-foreground">
        {t('summaryHeading')}
      </h2>

      <dl className="space-y-3 border-b border-border pb-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">{t('totalItemsLabel')}</dt>
          <dd className="font-medium text-foreground">
            {t('totalItemsValue', { count: totalQuantity })}
          </dd>
        </div>
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-semibold text-foreground">
            {t('totalPriceLabel')}
          </dt>
          <dd className="text-xl font-bold text-foreground">
            {formatPrice(totalPrice)}
          </dd>
        </div>
      </dl>

      <div className="space-y-3">
        <Button
          type="button"
          size="lg"
          disabled={isMutating}
          onClick={onCheckoutClick}
          className="w-full"
        >
          <span>{t('checkoutButton')}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>

        <ButtonLink
          href="/products"
          variant="secondary"
          size="md"
          className="w-full"
        >
          {tCommon('continueShopping')}
        </ButtonLink>
      </div>
    </aside>
  );
}

export default function CartView() {
  const t = useTranslations('Cart');
  const tCommon = useTranslations('Common');
  const router = useRouter();
  const {
    cart,
    totalQuantity,
    isLoading,
    cartError,
    updateItem,
    removeItem,
    refreshCart,
  } = useCart();

  const [pendingVariantId, setPendingVariantId] = useState<number | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<number, CartItemError>>(
    {},
  );

  const isMutating = pendingVariantId !== null;

  function clearItemError(variantId: number) {
    setItemErrors((prev) => {
      if (!(variantId in prev)) return prev;
      const next = { ...prev };
      delete next[variantId];
      return next;
    });
  }

  async function handleUpdateQuantity(variantId: number, nextQuantity: number) {
    if (isMutating || nextQuantity < 1) {
      return;
    }

    clearItemError(variantId);
    setPendingVariantId(variantId);

    const result = await updateItem(variantId, nextQuantity);
    setPendingVariantId(null);

    if (result.error) {
      if (result.status === 409 && result.conflict) {
        const available = result.conflict.available;
        setItemErrors((prev) => ({
          ...prev,
          [variantId]: { kind: 'conflict', available },
        }));
      } else {
        const err = result.error;
        setItemErrors((prev) => ({
          ...prev,
          [variantId]: { kind: 'update', error: err },
        }));
      }
    }
  }

  async function handleRemoveItem(variantId: number) {
    if (isMutating) {
      return;
    }

    clearItemError(variantId);
    setPendingVariantId(variantId);

    const result = await removeItem(variantId);
    setPendingVariantId(null);

    if (result.error && result.status !== 404) {
      const err = result.error;
      setItemErrors((prev) => ({
        ...prev,
        [variantId]: { kind: 'remove', error: err },
      }));
    }
  }

  const items = cart?.items ?? [];

  return (
    <>
      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t('eyebrow')}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('heading')}
          </h1>
          {!isLoading && totalQuantity > 0 && (
            <span className="text-sm font-medium text-muted-foreground">
              {t('totalCount', { count: totalQuantity })}
            </span>
          )}
        </div>
      </header>

      {isLoading ? (
        <CartSkeleton ariaLabel={t('skeletonAria')} />
      ) : !cart && cartError ? (
        <div className="mt-8 space-y-4">
          <Alert>{t('loadError', { error: cartError })}</Alert>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refreshCart()}
          >
            {tCommon('retry')}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <section
          aria-label={t('emptyAria')}
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            {t('emptyTitle')}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('emptyDescription')}
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/products" size="lg">
              {tCommon('startShopping')}
            </ButtonLink>
          </div>
        </section>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          {/* 左側：購物車商品列表 */}
          <section aria-label={t('itemsAria')} className="space-y-4">
            {items.map((item) => (
              <CartItemRow
                key={item.variant_id}
                item={item}
                isMutating={isMutating}
                isPending={pendingVariantId === item.variant_id}
                error={itemErrors[item.variant_id]}
                onUpdateQuantity={(variantId, nextQuantity) =>
                  void handleUpdateQuantity(variantId, nextQuantity)
                }
                onRemove={(variantId) => void handleRemoveItem(variantId)}
              />
            ))}
          </section>

          {/* 右側：訂單摘要 */}
          <CartSummary
            totalQuantity={cart?.total_quantity ?? 0}
            totalPrice={cart?.total_price ?? '0'}
            isMutating={isMutating}
            onCheckoutClick={() => router.push('/checkout')}
          />
        </div>
      )}
    </>
  );
}
