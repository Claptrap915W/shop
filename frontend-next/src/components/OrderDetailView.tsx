'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button, ButtonLink } from '@/components/ui/Button';
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge';
import { useAuth } from '@/context/AuthContext';
import {
  fetchOrderDetail,
  formatDateTime,
  formatPrice,
  toProxyMediaPath,
} from '@/lib/api';
import type { OrderDetail } from '@/types/api';

interface OrderDetailViewProps {
  orderNo: string;
}

interface OrderDetailFetchState {
  loadedKey: string | null;
  order: OrderDetail | null;
  status: number | null;
  error: string | null;
}

function OrderDetailSkeleton() {
  return (
    <div
      aria-label="載入訂單詳情中"
      className="mt-8 grid animate-pulse grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]"
    >
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="h-5 w-32 rounded bg-muted" />
        <div className="flex gap-4">
          <div className="h-20 w-20 shrink-0 rounded-xl bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 rounded bg-muted" />
            <div className="h-3.5 w-1/3 rounded bg-muted" />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="h-20 w-20 shrink-0 rounded-xl bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/3 rounded bg-muted" />
            <div className="h-3.5 w-1/4 rounded bg-muted" />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-6">
          <div className="h-5 w-24 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-3/4 rounded bg-muted" />
          <div className="h-6 w-1/2 rounded bg-muted" />
        </div>
        <div className="space-y-3 rounded-2xl border border-border bg-surface p-6">
          <div className="h-5 w-24 rounded bg-muted" />
          <div className="h-4 w-2/3 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailView({ orderNo }: OrderDetailViewProps) {
  const { refreshProfile } = useAuth();
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${orderNo}:${reloadTick}`;

  const [state, setState] = useState<OrderDetailFetchState>({
    loadedKey: null,
    order: null,
    status: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      const result = await fetchOrderDetail(orderNo, controller.signal);
      if (!active || controller.signal.aborted) {
        return;
      }

      if (result.status === 401 || result.status === 403) {
        await refreshProfile();
        return;
      }

      setState({
        loadedKey: requestKey,
        order: result.data,
        status: result.status,
        error: result.error,
      });
    }

    void load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [orderNo, requestKey, refreshProfile]);

  const isLoading = state.loadedKey !== requestKey;
  const order = state.order;

  return (
    <>
      <div className="mb-4">
        <Link
          href="/orders"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          ← 返回歷史訂單
        </Link>
      </div>

      <header className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Order Detail
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {order?.order_no ?? orderNo}
            </h1>
            {order && <OrderStatusBadge status={order.status} />}
          </div>
          {order && (
            <p className="text-sm text-muted-foreground">
              下單時間：{formatDateTime(order.created_at)}
            </p>
          )}
        </div>
      </header>

      {isLoading ? (
        <OrderDetailSkeleton />
      ) : state.status === 404 ? (
        <section
          aria-label="找不到訂單提示"
          className="mt-8 rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            找不到此筆訂單
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            訂單編號「{orderNo}」不存在，或你不具備檢視此筆訂單的權限。
          </p>
          <div className="mt-6 flex justify-center">
            <ButtonLink href="/orders" variant="secondary" size="md">
              返回歷史訂單
            </ButtonLink>
          </div>
        </section>
      ) : state.error || !order ? (
        <div className="mt-8 space-y-4">
          <Alert>
            無法取得訂單詳情（{state.error ?? '未知錯誤'}），請確認後端 API 服務是否已啟動。
          </Alert>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReloadTick((prev) => prev + 1)}
            >
              重新整理
            </Button>
            <ButtonLink href="/orders" variant="secondary">
              返回歷史訂單
            </ButtonLink>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          {/* 左側：商品快照清單 */}
          <section
            aria-label="訂單商品明細"
            className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
          >
            <div className="flex items-baseline justify-between border-b border-border pb-4">
              <h2 className="text-lg font-bold text-foreground">商品快照明細</h2>
              <span className="text-xs font-medium text-muted-foreground">
                共 {order.items.length} 項商品
              </span>
            </div>

            <ul className="divide-y divide-border">
              {order.items.map((item, index) => {
                const imgSrc = toProxyMediaPath(item.image_url);
                return (
                  <li
                    key={`${item.product_name}-${item.color_name}-${item.size}-${index}`}
                    className="flex flex-col gap-4 py-5 first:pt-5 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      {imgSrc ? (
                        <Image
                          src={imgSrc}
                          alt={item.product_name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground/70">
                          暫無圖片
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="text-base font-semibold text-foreground">
                        {item.product_name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        顏色：{item.color_name || '單一顏色'} ／ 尺寸：
                        {item.size}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        數量：× {item.quantity}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-base font-bold text-foreground">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 右側：付款與收件資訊快照 */}
          <div className="space-y-6">
            <section
              aria-label="付款資訊快照"
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <h2 className="border-b border-border pb-4 text-lg font-bold text-foreground">
                付款資訊
              </h2>

              <dl className="mt-4 space-y-3 text-sm">
                {order.payment ? (
                  <>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted-foreground">付款方式</dt>
                      <dd className="font-medium text-foreground">
                        {order.payment.method_display || order.payment.method}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-muted-foreground">信用卡卡號</dt>
                      <dd className="font-mono font-medium text-foreground">
                        **** **** **** {order.payment.card_last_four || '----'}
                      </dd>
                    </div>
                    {order.payment.transaction_id && (
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">交易編號</dt>
                        <dd className="font-mono text-xs font-medium text-foreground">
                          {order.payment.transaction_id}
                        </dd>
                      </div>
                    )}
                    {order.payment.paid_at && (
                      <div className="flex items-center justify-between gap-4">
                        <dt className="text-muted-foreground">付款時間</dt>
                        <dd className="text-xs font-medium text-foreground">
                          {formatDateTime(order.payment.paid_at)}
                        </dd>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    尚無付款紀錄。
                  </p>
                )}

                <div className="flex items-baseline justify-between border-t border-border pt-3">
                  <dt className="font-semibold text-foreground">訂單總額</dt>
                  <dd className="text-xl font-bold text-foreground">
                    {formatPrice(order.total)}
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-label="收件資訊快照"
              className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
            >
              <h2 className="border-b border-border pb-4 text-lg font-bold text-foreground">
                收件資訊快照
              </h2>

              <dl className="mt-4 divide-y divide-border text-sm">
                <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0">
                  <dt className="shrink-0 text-muted-foreground">收件人</dt>
                  <dd className="text-right font-medium text-foreground">
                    {order.full_name}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted-foreground">電子郵件</dt>
                  <dd className="break-all text-right font-medium text-foreground">
                    {order.email}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted-foreground">聯絡電話</dt>
                  <dd className="text-right font-medium text-foreground">
                    {order.phone}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5 last:pb-0">
                  <dt className="shrink-0 text-muted-foreground">收件地址</dt>
                  <dd className="text-right font-medium text-foreground">
                    {order.address}
                  </dd>
                </div>
              </dl>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <ButtonLink href="/orders" variant="secondary" size="md">
                歷史訂單
              </ButtonLink>
              <ButtonLink href="/products" variant="primary" size="md">
                繼續購物
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
