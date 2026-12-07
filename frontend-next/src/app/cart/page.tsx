'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useCart } from '@/context/CartContext';
import { formatPrice, toProxyMediaPath } from '@/lib/api';

const SKELETON_ROWS = [1, 2] as const;

export default function CartPage() {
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
  const [itemErrors, setItemErrors] = useState<Record<number, string>>({});
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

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
    setCheckoutNotice(null);
    setPendingVariantId(variantId);

    const result = await updateItem(variantId, nextQuantity);
    setPendingVariantId(null);

    if (result.error) {
      if (result.status === 409 && result.conflict) {
        setItemErrors((prev) => ({
          ...prev,
          [variantId]: `庫存僅剩 ${result.conflict?.available} 件`,
        }));
      } else {
        setItemErrors((prev) => ({
          ...prev,
          [variantId]: `更新數量失敗（${result.error}）`,
        }));
      }
    }
  }

  async function handleRemoveItem(variantId: number) {
    if (isMutating) {
      return;
    }

    clearItemError(variantId);
    setCheckoutNotice(null);
    setPendingVariantId(variantId);

    const result = await removeItem(variantId);
    setPendingVariantId(null);

    if (result.error && result.status !== 404) {
      setItemErrors((prev) => ({
        ...prev,
        [variantId]: `移除商品失敗（${result.error}）`,
      }));
    }
  }

  const items = cart?.items ?? [];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <title>購物車 | NOVA Shop</title>

      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Shopping Cart
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            購物車
          </h1>
          {!isLoading && totalQuantity > 0 && (
            <span className="text-sm font-medium text-muted-foreground">
              共 {totalQuantity} 件商品
            </span>
          )}
        </div>
      </header>

      {isLoading ? (
        <div
          aria-label="載入購物車中"
          className="mt-8 grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]"
        >
          <div className="space-y-4">
            {SKELETON_ROWS.map((row) => (
              <div
                key={row}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5"
              >
                <div className="h-24 w-24 shrink-0 rounded-xl bg-muted sm:h-28 sm:w-28" />
                <div className="flex flex-1 flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="h-5 w-1/2 rounded bg-muted" />
                    <div className="h-3.5 w-2/3 rounded bg-muted" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="h-8 w-28 rounded-lg bg-muted" />
                    <div className="h-5 w-20 rounded bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
            <div className="h-5 w-24 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-7 w-full rounded bg-muted" />
            <div className="h-11 w-full rounded-full bg-muted" />
          </div>
        </div>
      ) : !cart && cartError ? (
        <div className="mt-8 space-y-4">
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            無法取得購物車內容（{cartError}），請確認後端 API 服務是否已啟動。
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void refreshCart()}
          >
            重新整理
          </Button>
        </div>
      ) : items.length === 0 ? (
        <section
          aria-label="空購物車提示"
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            你的購物車目前是空的
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            還沒挑選心儀的日常單品嗎？快到商品目錄探索最新上架款式與尺寸庫存吧。
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/products" size="lg">
              去逛逛
            </ButtonLink>
          </div>
        </section>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          {/* 左側：購物車商品列表 */}
          <section aria-label="購物車商品清單" className="space-y-4">
            {items.map((item) => {
              const imgSrc = toProxyMediaPath(item.image);
              const isThisItemPending = pendingVariantId === item.variant_id;
              const isMinQuantity = item.quantity <= 1;
              const itemError = itemErrors[item.variant_id];

              return (
                <article
                  key={item.variant_id}
                  className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
                >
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
                          暫無圖片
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
                            顏色：{item.color?.name ?? '單一顏色'} ／ 尺寸：
                            {item.size}
                          </p>
                          <p className="text-xs text-muted-foreground/70">
                            SKU：{item.sku}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-base font-bold text-foreground">
                            {formatPrice(item.subtotal)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            單價 {formatPrice(item.price)}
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
                                void handleUpdateQuantity(
                                  item.variant_id,
                                  item.quantity - 1,
                                )
                              }
                              aria-label="減少數量"
                              title={
                                isMinQuantity
                                  ? '數量已為 1，如需刪除請點選移除'
                                  : '減少數量'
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
                              {isThisItemPending ? '...' : item.quantity}
                            </span>

                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() =>
                                void handleUpdateQuantity(
                                  item.variant_id,
                                  item.quantity + 1,
                                )
                              }
                              aria-label="增加數量"
                              title="增加數量"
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
                              數量為 1，如需刪除請點移除
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => void handleRemoveItem(item.variant_id)}
                          className="text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:text-muted-foreground/70"
                        >
                          {isThisItemPending ? '處理中...' : '移除'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {itemError && (
                    <p
                      role="alert"
                      className="mt-3 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
                    >
                      {itemError}
                    </p>
                  )}
                </article>
              );
            })}
          </section>

          {/* 右側：訂單摘要 */}
          <aside
            aria-label="購物車摘要"
            className="space-y-5 rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-24"
          >
            <h2 className="text-lg font-bold text-foreground">訂單摘要</h2>

            <dl className="space-y-3 border-b border-border pb-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">商品總件數</dt>
                <dd className="font-medium text-foreground">
                  {cart?.total_quantity ?? 0} 件
                </dd>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <dt className="font-semibold text-foreground">總金額</dt>
                <dd className="text-xl font-bold text-foreground">
                  {formatPrice(cart?.total_price ?? '0')}
                </dd>
              </div>
            </dl>

            <div className="space-y-3">
              <Button
                type="button"
                size="lg"
                disabled={isMutating}
                onClick={() =>
                  setCheckoutNotice('結帳功能將於 Phase 6 開放')
                }
                className="w-full"
              >
                前往結帳
              </Button>

              {checkoutNotice && (
                <p
                  role="status"
                  className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-xs text-muted-foreground"
                >
                  {checkoutNotice}
                </p>
              )}

              <ButtonLink
                href="/products"
                variant="secondary"
                size="md"
                className="w-full"
              >
                繼續購物
              </ButtonLink>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
