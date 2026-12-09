export const LOCALES = ['zh-HK', 'en'] as const;

export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = 'zh-HK';

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE';

export function isAppLocale(
  value: string | undefined | null,
): value is AppLocale {
  return value === 'zh-HK' || value === 'en';
}

export function resolveAppLocale(
  value: string | undefined | null,
): AppLocale {
  return isAppLocale(value) ? value : DEFAULT_LOCALE;
}
