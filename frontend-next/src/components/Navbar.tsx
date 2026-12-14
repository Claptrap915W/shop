'use client';

import {
  ChevronDown,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  UserPlus,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Fragment, useState, type SubmitEvent } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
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

function StarDivider() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 61 60"
      fill="currentColor"
      className="h-3 w-3 shrink-0 text-muted-foreground/70"
    >
      <path d="M29.302 -0.00499268L38.533 21.2005L60.3307 28.9297L39.1253 38.1607L31.396 59.9585L22.165 38.753L0.367297 31.0237L21.5728 21.7928L29.302 -0.00499268Z" />
    </svg>
  );
}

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
    <>
      <div className="bg-topbar text-topbar-foreground">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-2 sm:px-6">
          <p className="text-xs font-medium tracking-wide">
            {t('topbarWelcome')}
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-nav shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="shrink-0 text-xl font-extrabold tracking-widest text-accent transition-colors hover:text-gold"
          >
            {t('brand')}
          </Link>

          <nav
            aria-label={t('mainNavAria')}
            className="hidden items-center gap-2 lg:flex xl:gap-2.5"
          >
            {NAV_ITEMS.map((item, index) => (
              <Fragment key={item.href}>
                {index > 0 && <StarDivider />}
                <Link
                  href={item.href}
                  className={`shrink-0 text-sm font-medium transition-colors ${
                    isActive(item.href)
                      ? 'text-foreground underline decoration-accent decoration-2 underline-offset-8'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t(item.key)}
                </Link>
              </Fragment>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <form
              onSubmit={handleSearch}
              className="hidden items-center gap-1.5 xl:flex"
            >
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label={t('searchAria')}
                className="w-32 rounded-full border border-input bg-surface px-3.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none 2xl:w-44"
              />
              <Button type="submit" size="sm">
                <Search className="size-4" aria-hidden="true" />
                <span>{t('searchButton')}</span>
              </Button>
            </form>

            <Link
              href="/products"
              aria-label={t('searchAria')}
              className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors lg:inline-flex xl:hidden ${
                isActive('/products')
                  ? 'border-primary bg-muted text-foreground'
                  : 'border-input bg-surface text-foreground hover:bg-muted'
              }`}
            >
              <Search className="size-4" aria-hidden="true" />
            </Link>

            <Link
              href="/favourites"
              aria-label={
                user && favouriteIds.size > 0
                  ? t('favouritesAriaWithCount', { count: favouriteIds.size })
                  : t('favouritesAriaEmpty')
              }
              className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors lg:inline-flex ${
                isActive('/favourites')
                  ? 'border-primary bg-muted text-foreground'
                  : 'border-input bg-surface text-foreground hover:bg-muted'
              }`}
            >
              <Heart className="size-4" aria-hidden="true" />
              <span>{t('favourites')}</span>
              {user && favouriteIds.size > 0 && (
                <span className="text-muted-foreground/70">
                  {favouriteIds.size}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={
                totalQuantity > 0
                  ? t('cartAriaWithCount', { count: totalQuantity })
                  : t('cartAriaEmpty')
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive('/cart')
                  ? 'border-primary bg-muted text-foreground'
                  : 'border-input bg-surface text-foreground hover:bg-muted'
              }`}
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              <span>{t('cart')}</span>
              {totalQuantity > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold leading-none text-primary-foreground">
                  {totalQuantity}
                </span>
              )}
            </Link>

            <div className="hidden items-center lg:flex">
              {isAuthLoading ? (
                <Skeleton className="h-8 w-24 rounded-full" />
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={t('accountMenuAria')}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive('/dashboard') ||
                        isActive('/orders') ||
                        isActive('/login') ||
                        isActive('/register')
                          ? 'border-primary bg-muted text-foreground'
                          : 'border-input bg-surface text-foreground hover:bg-muted'
                      }`}
                    >
                      <User className="size-4" aria-hidden="true" />
                      <span className="max-w-24 truncate">
                        {user ? user.username : t('account')}
                      </span>
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-52">
                    {user ? (
                      <>
                        <DropdownMenuLabel className="truncate">
                          {t('signedInAs', { username: user.username })}
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard">
                            <User className="size-4" aria-hidden="true" />
                            <span>{t('dashboard')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/orders">
                            <Package className="size-4" aria-hidden="true" />
                            <span>{t('orders')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href="/favourites"
                            className="flex w-full items-center justify-between"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Heart className="size-4" aria-hidden="true" />
                              <span>{t('favourites')}</span>
                            </span>
                            {favouriteIds.size > 0 && (
                              <span className="text-xs text-muted-foreground/70">
                                {favouriteIds.size}
                              </span>
                            )}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={isLoggingOut}
                          onSelect={() => void handleLogout()}
                        >
                          <LogOut className="size-4" aria-hidden="true" />
                          <span>
                            {isLoggingOut ? t('loggingOut') : t('logout')}
                          </span>
                        </DropdownMenuItem>
                      </>
                    ) : (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/login">
                            <LogIn className="size-4" aria-hidden="true" />
                            <span>{t('login')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/register">
                            <UserPlus className="size-4" aria-hidden="true" />
                            <span>{t('register')}</span>
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <LocaleSwitcher />

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label={t('toggleMenuAria')}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-input bg-surface px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted lg:hidden"
                >
                  <Menu className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('menu')}</span>
                </button>
              </SheetTrigger>

              <SheetContent
                side="right"
                closeLabel={t('close')}
                className="flex flex-col border-l border-border bg-nav p-0 data-[side=right]:w-80 data-[side=right]:max-w-[85vw]"
              >
                <SheetHeader className="border-b border-border px-4 py-4">
                  <SheetTitle className="text-lg font-extrabold tracking-widest text-accent">
                    {t('brand')}
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    {t('mobileNavAria')}
                  </SheetDescription>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-4 pb-6">
                  <form
                    onSubmit={handleSearch}
                    className="mb-4 flex items-center gap-2"
                  >
                    <input
                      type="search"
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder={t('searchPlaceholder')}
                      aria-label={t('mobileSearchAria')}
                      className="min-w-0 flex-1 rounded-full border border-input bg-surface px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
                    />
                    <Button type="submit" size="sm" className="shrink-0 px-4 py-2">
                      <Search className="size-4" aria-hidden="true" />
                      <span>{t('searchButton')}</span>
                    </Button>
                  </form>

                  <nav
                    aria-label={t('mobileNavAria')}
                    className="flex flex-col gap-1"
                  >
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
                      <span className="inline-flex items-center gap-2">
                        <ShoppingBag className="size-4" aria-hidden="true" />
                        <span>{t('cart')}</span>
                      </span>
                      {totalQuantity > 0 && (
                        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-semibold leading-none text-primary-foreground">
                          {totalQuantity}
                        </span>
                      )}
                    </Link>

                    <Link
                      href="/favourites"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive('/favourites')
                          ? 'bg-muted text-foreground'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Heart className="size-4" aria-hidden="true" />
                        <span>{t('favourites')}</span>
                      </span>
                      {user && favouriteIds.size > 0 && (
                        <span className="text-xs text-muted-foreground/70">
                          {favouriteIds.size}
                        </span>
                      )}
                    </Link>

                    <div className="my-2 border-t border-border" />

                    {isAuthLoading ? (
                      <Skeleton className="h-9 w-full rounded-lg" />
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
                          <span className="inline-flex items-center gap-2">
                            <User className="size-4" aria-hidden="true" />
                            <span>{t('dashboard')}</span>
                          </span>
                          <span className="text-xs text-muted-foreground/70">
                            {user.username}
                          </span>
                        </Link>
                        <Link
                          href="/orders"
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            isActive('/orders')
                              ? 'bg-muted text-foreground'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                        >
                          <Package className="size-4" aria-hidden="true" />
                          <span>{t('orders')}</span>
                        </Link>
                        <button
                          type="button"
                          disabled={isLoggingOut}
                          onClick={() => void handleLogout()}
                          className="mt-1 inline-flex items-center gap-2 rounded-lg border border-input bg-surface px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:border-border disabled:bg-muted/50 disabled:text-muted-foreground/70"
                        >
                          <LogOut className="size-4" aria-hidden="true" />
                          <span>
                            {isLoggingOut ? t('loggingOut') : t('logout')}
                          </span>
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
                          <LogIn className="size-4" aria-hidden="true" />
                          <span>{t('login')}</span>
                        </ButtonLink>
                        <ButtonLink
                          href="/register"
                          variant="primary"
                          size="sm"
                          onClick={() => setMobileOpen(false)}
                          className="py-2"
                        >
                          <UserPlus className="size-4" aria-hidden="true" />
                          <span>{t('register')}</span>
                        </ButtonLink>
                      </div>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
