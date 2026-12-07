import Link from 'next/link';

interface FooterLink {
  label: string;
  href: string;
}

const SHOP_LINKS: readonly FooterLink[] = [
  { label: '首頁精選', href: '/' },
  { label: '瀏覽全部商品', href: '/products' },
];

const INFO_LINKS: readonly FooterLink[] = [
  { label: '關於 NOVA Shop', href: '/about' },
  { label: '常見問題 FAQs', href: '/faqs' },
  { label: '運送與退換貨說明', href: '/shipping' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <Link
              href="/"
              className="text-base font-bold tracking-widest text-zinc-900 dark:text-zinc-50"
            >
              NOVA SHOP
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              簡約實穿的日常服飾選物店，提供清晰規格、即時庫存與安心售後體驗。
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              探索商品
            </h2>
            <ul className="mt-3 space-y-2">
              {SHOP_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              顧客服務
            </h2>
            <ul className="mt-3 space-y-2">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          © {year} NOVA Shop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}