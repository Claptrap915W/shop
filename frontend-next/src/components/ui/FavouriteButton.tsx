'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export interface FavouriteButtonProps {
  productId: number;
  productName: string;
  showLabel?: boolean;
  className?: string;
}

export function FavouriteButton({
  productId,
  productName,
  showLabel = false,
  className,
}: FavouriteButtonProps) {
  const t = useTranslations('Favourites.button');
  const { user, isLoading, favouriteIds, toggleFavouriteItem } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, setIsPending] = useState(false);

  const isFavourited = Boolean(user) && favouriteIds.has(productId);
  const isDisabled = isLoading || isPending;

  function redirectToLogin() {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const nextPath = search ? `${pathname}${search}` : pathname;
    router.push(`/login?next=${encodeURIComponent(nextPath || '/')}`);
  }

  async function handleToggle() {
    if (isDisabled) return;

    if (!user) {
      redirectToLogin();
      return;
    }

    setIsPending(true);
    const result = await toggleFavouriteItem(productId);
    setIsPending(false);

    if (result.status === 401 || result.status === 403) {
      redirectToLogin();
    }
  }

  const labelText = isPending
    ? t('processing')
    : isFavourited
      ? t('saved')
      : t('save');

  const stateClasses = isDisabled
    ? 'cursor-not-allowed border-border bg-muted/50 text-muted-foreground/70'
    : showLabel
      ? isFavourited
        ? 'border-destructive/30 bg-destructive/10 text-destructive hover:bg-muted'
        : 'border-input bg-surface text-foreground hover:border-primary hover:bg-muted'
      : isFavourited
        ? 'border-destructive/30 bg-surface text-destructive hover:bg-muted'
        : 'border-input bg-surface text-muted-foreground hover:border-primary hover:bg-muted hover:text-foreground';

  const layoutClasses = showLabel
    ? 'inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors'
    : 'inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-colors';

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => void handleToggle()}
      aria-pressed={isFavourited}
      aria-label={
        isFavourited
          ? t('removeAria', { name: productName })
          : t('addAria', { name: productName })
      }
      title={isFavourited ? t('removeTitle') : t('addTitle')}
      className={[layoutClasses, stateClasses, className]
        .filter(Boolean)
        .join(' ')}
    >
      <svg
        viewBox="0 0 24 24"
        fill={isFavourited ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4 shrink-0"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {showLabel && <span>{labelText}</span>}
    </button>
  );
}
