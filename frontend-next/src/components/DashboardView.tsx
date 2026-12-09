'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import type { VipLevel } from '@/types/api';

interface VipTierMeta {
  level: VipLevel;
  minPoints: number;
}

const VIP_TIERS: readonly VipTierMeta[] = [
  { level: 'normal', minPoints: 0 },
  { level: 'silver', minPoints: 1000 },
  { level: 'gold', minPoints: 5000 },
  { level: 'diamond', minPoints: 10000 },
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
  const t = useTranslations('Dashboard');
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
  const currentTierLabel = t(`tiers.${user.vip_level}.label`);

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
            {t('eyebrow')}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {t('welcome', { username: user.username })}
            </h1>
            <span className="inline-flex items-center rounded-full border border-input bg-muted/50 px-3 py-1 text-xs font-semibold text-foreground">
              {currentTierLabel}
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
          {isLoggingOut ? t('loggingOut') : t('logout')}
        </Button>
      </header>

      {/* VIP 等級與積分進度面板 */}
      <section
        aria-label={t('vipSectionAria')}
        className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('currentPointsLabel')}
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {user.points.toLocaleString('en-HK')}{' '}
              <span className="text-base font-medium text-muted-foreground">
                {t('pointsUnit')}
              </span>
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('currentTierLabel')}
            </p>
            <p className="mt-2 text-lg font-bold text-foreground">
              {currentTierLabel}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            {nextTier ? (
              <>
                <span className="font-medium text-foreground">
                  {t.rich('nextTierProgress', {
                    remaining: remainingPoints.toLocaleString('en-HK'),
                    nextTier: t(`tiers.${nextTier.level}.label`),
                    accent: (chunks) => (
                      <span className="font-bold text-accent">{chunks}</span>
                    ),
                  })}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {t('pointsFraction', {
                    current: user.points.toLocaleString('en-HK'),
                    target: nextTier.minPoints.toLocaleString('en-HK'),
                    percent,
                  })}
                </span>
              </>
            ) : (
              <>
                <span className="font-medium text-accent">
                  {t('maxTierCongrats', { tier: t('tiers.diamond.label') })}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {t('maxTierThreshold')}
                </span>
              </>
            )}
          </div>

          <div
            role="progressbar"
            aria-label={t('progressAria')}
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
                    {t(`tiers.${tier.level}.label`)}
                  </p>
                  {isCurrent ? (
                    <span className="text-xs font-semibold text-accent">
                      {t('currentBadge')}
                    </span>
                  ) : isReached ? (
                    <span className="text-xs text-muted-foreground">
                      {t('reachedBadge')}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t(`tiers.${tier.level}.code`)}
                </p>
                <p className="mt-2 text-xs font-medium text-muted-foreground/70">
                  {t('tierMinPoints', {
                    points: tier.minPoints.toLocaleString('en-HK'),
                  })}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 會員基本資訊與統計／快速入口 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section
          aria-label={t('profileSectionAria')}
          className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-foreground">
            {t('profileHeading')}
          </h2>
          <dl className="mt-5 divide-y divide-border text-sm">
            <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <dt className="text-muted-foreground">{t('usernameLabel')}</dt>
              <dd className="font-medium text-foreground">{user.username}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">{t('emailLabel')}</dt>
              <dd
                className={
                  user.email
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground/70'
                }
              >
                {user.email || t('notProvided')}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground">{t('phoneLabel')}</dt>
              <dd
                className={
                  user.phone
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground/70'
                }
              >
                {user.phone || t('notProvided')}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3 last:pb-0">
              <dt className="shrink-0 text-muted-foreground">
                {t('addressLabel')}
              </dt>
              <dd
                className={`text-right ${
                  user.address
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground/70'
                }`}
              >
                {user.address || t('notProvided')}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-label={t('quickSectionAria')}
          className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-6 shadow-sm"
        >
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {t('quickHeading')}
            </h2>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <Link
                href="/favourites"
                className="rounded-xl border border-border bg-muted/50 p-4 transition-colors hover:border-primary"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {t('savedItemsLabel')}
                </p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {user.favourites_count}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    {t('itemUnit')}
                  </span>
                </p>
              </Link>

              <Link
                href="/cart"
                className="rounded-xl border border-border bg-muted/50 p-4 transition-colors hover:border-primary"
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {t('cartItemsLabel')}
                </p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {totalQuantity}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    {t('itemUnit')}
                  </span>
                </p>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <ButtonLink href="/orders" variant="primary" size="md">
              {t('ordersButton')}
            </ButtonLink>
            <ButtonLink href="/favourites" variant="secondary" size="md">
              {t('favouritesButton')}
            </ButtonLink>
            <ButtonLink href="/cart" variant="secondary" size="md">
              {t('cartButton')}
            </ButtonLink>
            <ButtonLink href="/products" variant="secondary" size="md">
              {t('productsButton')}
            </ButtonLink>
          </div>
        </section>
      </div>
    </div>
  );
}
