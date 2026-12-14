import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

interface FooterLink {
  key: 'homeFeatured' | 'browseAll' | 'aboutBrand' | 'faqsLink' | 'shippingLink';
  href: string;
}

const SHOP_LINKS: readonly FooterLink[] = [
  { key: 'homeFeatured', href: '/' },
  { key: 'browseAll', href: '/products' },
];

const INFO_LINKS: readonly FooterLink[] = [
  { key: 'aboutBrand', href: '/about' },
  { key: 'faqsLink', href: '/faqs' },
  { key: 'shippingLink', href: '/shipping' },
];

export default async function Footer() {
  const t = await getTranslations('Footer');
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-nav">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <Link
              href="/"
              className="inline-block text-xl font-extrabold tracking-widest text-accent transition-colors hover:text-gold"
            >
              {t('brand')}
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t('tagline')}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t('shopHeading')}
            </h2>
            <ul className="mt-3 space-y-2">
              {SHOP_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-accent"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              {t('serviceHeading')}
            </h2>
            <ul className="mt-3 space-y-2">
              {INFO_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-accent"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          {t('copyright', { year })}
        </div>
      </div>
    </footer>
  );
}
