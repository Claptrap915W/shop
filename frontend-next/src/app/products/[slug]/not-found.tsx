import { getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/ui/Button';

export default async function ProductNotFound() {
  const t = await getTranslations('ProductNotFound');

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t('eyebrow')}
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t('heading')}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t('description')}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/products" className="px-6">
            {t('backToAll')}
          </ButtonLink>
          <ButtonLink href="/" variant="secondary" className="px-6">
            {t('backToHome')}
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
