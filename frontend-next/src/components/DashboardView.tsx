'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import type { VipLevel } from '@/types/api';

interface VipTierMeta {
  level: VipLevel;
  display: string;
  zhLabel: string;
  minPoints: number;
}

const VIP_TIERS: readonly VipTierMeta[] = [
  { level: 'normal', display: 'Regular Member', zhLabel: '一般會員', minPoints: 0 },
  { level: 'silver', display: 'Silver Member', zhLabel: '銀卡會員', minPoints: 1000 },
  { level: 'gold', display: 'Gold Member', zhLabel: '金卡會員', minPoints: 5000 },
  { level: 'diamond', display: 'Diamond Member', zhLabel: '鑽石會員', minPoints: 10000 },
];

function getVipProgress(vipLevel: VipLevel, points: number) {
  const currentIndex = Math.max(
    0,
    VIP_TIERS.findIndex((tier) => tier.level === vipLevel),
  );
  const nextTier = VIP_TIERS[currentIndex + 1] ?? null;

  if (!nextTier) {
    return {
      nextTier: null,
      remainingPoints: 0,
      percent: 100,
    };
  }

  const remainingPoints = Math.max(0, nextTier.minPoints - points);
  const percent = Math.min(
    100,
    Math.max(0, Math.round((points / nextTier.minPoints) * 100)),
  );

  return {
    nextTier,
    remainingPoints,
    percent,
  };
}

export default function DashboardView() {
  const { user, logout, refreshProfile } = useAuth();
  const { totalQuantity } = useCart();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  if (!user) {
    return null;
  }

  const { nextTier, remainingPoints, percent } = getVipProgress(
    user.vip_level,
    user.points,
  );

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    await logout();
    setIsLoggingOut(false);
    router.push('/');
  }

  return (
    <div className="space-y-8">
      {/* 頁首：歡迎訊息與登出按鈕 */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Member Dashboard
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              歡迎回來，{user.username}
            </h1>
            <span className="inline-flex items-center rounded-full border border-input bg-muted/50 px-3 py-1 text-xs font-semibold text-foreground">
              {user.vip_level_display}
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isLoggingOut}
          onClick={() => void handleLogout()}
        >
          {isLoggingOut ? '登出中...' : '登出帳號'}
        </Button>
      </header>

      {/* VIP 等級與積分進度面板 */}
      <section
        aria-label="VIP 等級與積分進度"
        className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              目前會員積分
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {user.points.toLocaleString('en-HK')}{' '}
              <span className="text-base font-medium text-muted-foreground">
                積分
              </span>
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              目前 VIP 等級
            </p>
            <p className="mt-2 text-lg font-bold text-foreground">
              {user.vip_level_display}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            {nextTier ? (
              <>
                <span className="font-medium text-foreground">
                  再累積{' '}
                  <span className="font-bold text-accent">
                    {remainingPoints.toLocaleString('en-HK')}
                  </span>{' '}
                  積分即可升級 {nextTier.display}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {user.points.toLocaleString('en-HK')} /{' '}
                  {nextTier.minPoints.toLocaleString('en-HK')} 積分（{percent}%）
                </span>
              </>
            ) : (
              <>
                <span className="font-medium text-accent">
                  恭喜！你已達成最高等級 Diamond Member
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  門檻 10,000 積分（100%）
                </span>
              </>
            )}
          </div>

          <div
            role="progressbar"
            aria-label="VIP 升級進度"
            aria-valuemin={0}
            aria-valuemax={nextTier ? nextTier.minPoints : 10000}
            aria-valuenow={user.points}
            className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        {/* 4 階 VIP 等級門檻一覽 */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {VIP_TIERS.map((tier) => {
            const isCurrent = tier.level === user.vip_level;
            const isReached = user.points >= tier.minPoints;
            return (
              <div
                key={tier.level}
                className={`rounded-xl border p-3.5 ${
                  isCurrent
                    ? 'border-primary bg-muted'
                    : 'border-border bg-muted/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-foreground">
                    {tier.zhLabel}
                  </p>
                  {isCurrent ? (
                    <span className="text-xs font-semibold text-accent">
                      目前
                    </span>
                  ) : isReached ? (
                    <span className="text-xs text-muted-foreground">已達成</span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {tier.display}
                </p>
                <p className="mt-2 text-xs font-medium text-muted-foreground/70">
                  {tier.minPoints.toLocaleString('en-HK')} 積分起
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 會員基本資訊與統計／快速入口 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-label="會員基本資訊"
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-foreground">會員基本資訊</h2>
          <dl className="mt-5 divide-y divide-border text-sm">
            <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <dt className="text-muted-foreground">會員帳號</dt>
              <dd className="font-medium text-foreground">{user.username}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">電子郵件</dt>
              <dd
                className={
                  user.email
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground/70'
                }
              >
                {user.email || '尚未填寫'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">聯絡電話</dt>
              <dd
                className={
                  user.phone
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground/70'
                }
              >
                {user.phone || '尚未填寫'}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3 last:pb-0">
              <dt className="shrink-0 text-muted-foreground">收件地址</dt>
              <dd
                className={`text-right ${
                  user.address
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground/70'
                }`}
              >
                {user.address || '尚未填寫'}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-label="收藏統計與快速入口"
          className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-bold text-foreground">
              收藏與快速入口
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <Link
                href="/favourites"
                className="rounded-xl border border-border bg-muted/50 p-4 transition-colors hover:border-primary"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  已收藏商品
                </p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {user.favourites_count}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    件
                  </span>
                </p>
              </Link>

              <Link
                href="/cart"
                className="rounded-xl border border-border bg-muted/50 p-4 transition-colors hover:border-primary"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  購物車商品
                </p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {totalQuantity}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    件
                  </span>
                </p>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <ButtonLink href="/orders" variant="primary" size="md">
              歷史訂單
            </ButtonLink>
            <ButtonLink href="/favourites" variant="secondary" size="md">
              我的收藏
            </ButtonLink>
            <ButtonLink href="/cart" variant="secondary" size="md">
              購物車
            </ButtonLink>
            <ButtonLink href="/products" variant="secondary" size="md">
              瀏覽商品
            </ButtonLink>
          </div>
        </section>
      </div>
    </div>
  );
}
