'use client';

import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { setUserLocale } from '@/i18n/actions';
import { resolveAppLocale, type AppLocale } from '@/i18n/config';

export function LocaleSwitcher() {
  const locale = resolveAppLocale(useLocale());
  const t = useTranslations('Navbar');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const nextLocale: AppLocale = locale === 'zh-HK' ? 'en' : 'zh-HK';

  function handleToggle() {
    if (isPending) return;
    startTransition(async () => {
      await setUserLocale(nextLocale);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleToggle}
      aria-label={
        nextLocale === 'en' ? t('switchToEnAria') : t('switchToZhAria')
      }
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-input bg-surface px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:border-border disabled:bg-muted/50 disabled:text-muted-foreground/70"
    >
      <span
        className={
          locale === 'zh-HK'
            ? 'font-bold text-foreground'
            : 'text-muted-foreground'
        }
      >
        繁
      </span>
      <span aria-hidden="true" className="text-muted-foreground/70">
        /
      </span>
      <span
        className={
          locale === 'en'
            ? 'font-bold text-foreground'
            : 'text-muted-foreground'
        }
      >
        EN
      </span>
    </button>
  );
}
