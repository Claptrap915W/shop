'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useCart } from '@/context/CartContext';

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: '首頁', href: '/' },
  { label: '全部商品', href: '/products' },
  { label: '關於我們', href: '/about' },
  { label: '常見問題', href: '/faqs' },
  { label: '運送與退換貨', href: '/shipping' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalQuantity } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [keyword, setKeyword] = useState('');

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

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold tracking-widest text-foreground"
        >
          NOVA SHOP
        </Link>

        <nav aria-label="主導覽列" className="hidden items-center gap-6 md:flex">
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
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <form
            onSubmit={handleSearch}
            className="hidden items-center gap-2 lg:flex"
          >
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜尋商品、顏色、SKU..."
              aria-label="搜尋商品"
              className="w-48 rounded-full border border-input bg-muted/50 px-3.5 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
            <Button type="submit" size="sm">
              搜尋
            </Button>
          </form>

          <Link
            href="/cart"
            aria-label={
              totalQuantity > 0
                ? `購物車，目前有 ${totalQuantity} 件商品`
                : '購物車'
            }
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              isActive('/cart')
                ? 'border-primary bg-muted text-foreground'
                : 'border-input bg-surface text-foreground hover:bg-muted'
            }`}
          >
            <span>購物車</span>
            {totalQuantity > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold leading-none text-primary-foreground">
                {totalQuantity}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="切換手機選單"
            className="inline-flex items-center justify-center rounded-lg border border-input px-3 py-1.5 text-sm font-medium text-foreground md:hidden"
          >
            {mobileOpen ? '關閉' : '選單'}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex items-center gap-2">
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜尋商品、顏色、SKU..."
              aria-label="手機版搜尋商品"
              className="flex-1 rounded-full border border-input bg-muted/50 px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            />
            <Button type="submit" size="sm" className="px-4 py-2">
              搜尋
            </Button>
          </form>

          <nav aria-label="手機導覽列" className="flex flex-col gap-1">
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
                {item.label}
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
              <span>購物車</span>
              {totalQuantity > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-2 py-0.5 text-xs font-semibold leading-none text-primary-foreground">
                  {totalQuantity}
                </span>
              )}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}