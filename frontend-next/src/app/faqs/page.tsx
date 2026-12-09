import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/ui/Button';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('faqsTitle'),
    description: t('faqsDescription'),
  };
}

const FAQ_KEYS = ['stock', 'dispatch', 'guestCart', 'returns', 'search'] as const;

export default async function FaqsPage() {
  const t = await getTranslations('FaqsPage');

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

      <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-surface">
        {FAQ_KEYS.map((key, index) => (
          <details key={key} open={index === 0} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground sm:text-base">
              <span>{t(`items.${key}.question`)}</span>
              <span className="shrink-0 text-muted-foreground/70 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t(`items.${key}.answer`)}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/50 p-6">
        <p className="text-sm text-muted-foreground">{t('shippingPrompt')}</p>
        <ButtonLink href="/shipping" variant="secondary" className="px-4 py-2">
          {t('shippingButton')}
        </ButtonLink>
      </div>
    </main>
  );
}
