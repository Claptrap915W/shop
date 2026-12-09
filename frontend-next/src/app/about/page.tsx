import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/ui/Button';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('aboutTitle'),
    description: t('aboutDescription'),
  };
}

const VALUE_KEYS = ['dailyFit', 'transparentStock', 'afterSales'] as const;

export default async function AboutPage() {
  const t = await getTranslations('AboutPage');

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {t('eyebrow')}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {t('heading')}
      </h1>
      <p className="mt-5 text-base leading-relaxed text-muted-foreground">
        {t('intro')}
      </p>

      <section
        aria-label={t('valuesAria')}
        className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3"
      >
        {VALUE_KEYS.map((key) => (
          <div
            key={key}
            className="rounded-xl border border-border bg-surface p-6"
          >
            <h2 className="text-base font-semibold text-foreground">
              {t(`values.${key}.title`)}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t(`values.${key}.description`)}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-muted/50 p-6">
        <div className="flex-1">
          <h2 className="text-base font-semibold text-foreground">
            {t('ctaTitle')}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('ctaDescription')}
          </p>
        </div>
        <ButtonLink href="/products">{t('ctaButton')}</ButtonLink>
      </div>
    </main>
  );
}
