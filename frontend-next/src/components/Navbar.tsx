'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState, type SubmitEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

interface NavItem {
  key: 'home' | 'products' | 'about' | 'faqs' | 'shipping';
  href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { key: 'home', href: '/' },
  { key: 'products', href: '/products' },
  { key: 'about', href: '/about' },
  { key: 'faqs', href: '/faqs' },
  { key: 'shipping', href: '/shipping' },
];

export default function Navbar() {
  const t = useTranslations('Navbar');
  const pathname = usePathname();
  const router = useRouter();
  const { totalQuantity } = useCart();
  const {
    user,
    isLoading: isAuthLoading,
    favouriteIds,
    logout,
  } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function isActive(href: string): boolean {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearch(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = keyword.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setMobileOpen(false);
    await logout();
    setIsLoggingOut(false);
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 text-lg font-bold tracking-widest text-foreground"
        >
          NOVA SHOP
        </Link>

        <nav
          aria-label={t('mainNavAria')}
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? 'text-foreground underline decoration-2 underline-offset-8'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <form
            onSubmit={handleSearch}
            className="hidden items-center gap-2 xl:flex"
          >
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchAria')}
              className="w-44 rounded-full border border-input bg-muted/50 px-3.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
            <Button type="submit" size="sm">
              {t('searchButton')}
            </Button>
          </form>

          <Link
            href="/cart"
            aria-label={
              totalQuantity > 0
                ? t('cartAriaWithCount', { count: totalQuantity })
                : t('cartAriaEmpty')
            }
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isActive('/cart')
                ? 'border-primary bg-muted text-foreground'
                : 'border-input bg-surface text-foreground hover:bg-muted'
            }`}
          >
            <span>{t('cart')}</span>
            {totalQuantity > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold leading-none text-primary-foreground">
                {totalQuantity}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            {isAuthLoading ? (
              <div
                aria-hidden="true"
                className="h-8 w-24 animate-pulse rounded-full bg-muted"
              />
            ) : user ? (
              <>
                <Link
                  href="/favourites"
                  aria-label={
                    favouriteIds.size > 0
                      ? t('favouritesAriaWithCount', {
                          count: favouriteIds.size,
                        })
                      : t('favouritesAriaEmpty')
                  }
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive('/favourites')
                      ? 'border-primary bg-muted text-foreground'
                      : 'border-input bg-surface text-foreground hover:bg-muted'
                  }`}
                >
                  <span>{t('favourites')}</span>
                  {favouriteIds.size > 0 && (
                    <span className="text-muted-foreground/70">
                      {favouriteIds.size}
                    </span>
                  )}
                </Link>
                <Link
                  href="/orders"
                  className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive('/orders')
                      ? 'border-primary bg-muted text-foreground'
                      : 'border-input bg-surface text-foreground hover:bg-muted'
                  }`}
                >
                  {t('orders')}
                </Link>
                <Link
                  href="/dashboard"
                  className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive('/dashboard')
                      ? 'border-primary bg-muted text-foreground'
                      : 'border-input bg-surface text-foreground hover:bg-muted'
                  }`}
                >
                  {t('dashboard')}
                </Link>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                >
                  {isLoggingOut ? t('loggingOut') : t('logout')}
                </Button>
              </>
            ) : (
              <>
                <ButtonLink href="/login" variant="secondary" size="sm">
                  {t('login')}
                </ButtonLink>
                <ButtonLink href="/register" variant="primary" size="sm">
                  {t('register')}
                </ButtonLink>
              </>
            )}
          </div>

          <LocaleSwitcher />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={t('toggleMenuAria')}
            className="inline-flex items-center justify-center rounded-lg border border-input px-3 py-1.5 text-sm font-medium text-foreground lg:hidden"
          >
            {mobileOpen ? t('close') : t('menu')}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex items-center gap-2">
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('mobileSearchAria')}
              className="flex-1 rounded-full border border-input bg-muted/50 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
            <Button type="submit" size="sm" className="px-4 py-2">
              {t('searchButton')}
            </Button>
          </form>

          <nav aria-label={t('mobileNavAria')} className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(item.href)
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                {t(item.key)}
              </Link>
            ))}

            <Link
              href="/cart"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive('/cart')
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
              }`}
            >
              <span>{t('cart')}</span>
              {totalQuantity > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-semibold leading-none text-primary-foreground">
                  {totalQuantity}
                </span>
              )}
            </Link>

            <div className="my-2 border-t border-border" />

            {isAuthLoading ? (
              <div
                aria-hidden="true"
                className="h-9 w-full animate-pulse rounded-lg bg-muted"
              />
            ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive('/dashboard')
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <span>{t('dashboard')}</span>
                  <span className="text-xs text-muted-foreground/70">
                    {user.username}
                  </span>
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive('/orders')
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <span>{t('orders')}</span>
                </Link>
                <Link
                  href="/favourites"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive('/favourites')
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <span>{t('favourites')}</span>
                  {favouriteIds.size > 0 && (
                    <span className="text-xs text-muted-foreground/70">
                      {favouriteIds.size}
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                  className="mt-1 rounded-lg border border-input bg-surface px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:border-border disabled:bg-muted/50 disabled:text-muted-foreground/70"
                >
                  {isLoggingOut ? t('loggingOut') : t('logout')}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <ButtonLink
                  href="/login"
                  variant="secondary"
                  size="sm"
                  onClick={() => setMobileOpen(false)}
                  className="py-2"
                >
                  {t('login')}
                </ButtonLink>
                <ButtonLink
                  href="/register"
                  variant="primary"
                  size="sm"
                  onClick={() => setMobileOpen(false)}
                  className="py-2"
                >
                  {t('register')}
                </ButtonLink>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
