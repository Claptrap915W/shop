import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/ui/Button';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('shippingTitle'),
    description: t('shippingDescription'),
  };
}

const SHIPPING_OPTION_KEYS = ['standard', 'express', 'pickup'] as const;
const RETURN_RULE_KEYS = ['window', 'condition', 'hygiene', 'refund'] as const;

export default async function ShippingPage() {
  const t = await getTranslations('ShippingPage');

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {t('eyebrow')}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {t('heading')}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {t('intro')}
      </p>

      <section aria-label={t('methodsAria')} className="mt-10">
        <h2 className="text-lg font-semibold text-foreground">
          {t('methodsHeading')}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SHIPPING_OPTION_KEYS.map((key) => (
            <div
              key={key}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <h3 className="text-base font-semibold text-foreground">
                {t(`options.${key}.name`)}
              </h3>
              <p className="mt-2 text-sm font-medium text-accent">
                {t(`options.${key}.fee`)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('etaPrefix', { eta: t(`options.${key}.eta`) })}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {t(`options.${key}.note`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label={t('returnsAria')}
        className="mt-12 rounded-xl border border-border bg-surface p-6"
      >
        <h2 className="text-lg font-semibold text-foreground">
          {t('returnsHeading')}
        </h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
          {RETURN_RULE_KEYS.map((key) => (
            <li key={key} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{t(`rules.${key}`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <ButtonLink href="/products">{t('startShopping')}</ButtonLink>
        <ButtonLink href="/faqs" variant="secondary">
          {t('backToFaqs')}
        </ButtonLink>
      </div>
    </main>
  );
}
