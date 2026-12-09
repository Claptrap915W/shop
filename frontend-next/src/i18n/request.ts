import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import enMessages from '../../messages/en.json';
import zhHKMessages from '../../messages/zh-HK.json';
import {
  LOCALE_COOKIE_NAME,
  resolveAppLocale,
  type AppLocale,
} from './config';

export type AppMessages = typeof zhHKMessages;

const MESSAGES_BY_LOCALE: Record<AppLocale, AppMessages> = {
  'zh-HK': zhHKMessages,
  en: enMessages,
};

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const locale = resolveAppLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

  return {
    locale,
    messages: MESSAGES_BY_LOCALE[locale],
  };
});
