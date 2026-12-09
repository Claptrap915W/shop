'use server';

import { cookies } from 'next/headers';
import {
  LOCALE_COOKIE_NAME,
  resolveAppLocale,
  type AppLocale,
} from './config';

export async function setUserLocale(nextLocale: AppLocale): Promise<void> {
  const locale = resolveAppLocale(nextLocale);
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });
}
