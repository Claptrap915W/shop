import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import RegisterForm from '@/components/RegisterForm';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  return {
    title: t('registerTitle'),
    description: t('registerDescription'),
  };
}

function RegisterFormSkeleton({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div
      aria-label={ariaLabel}
      className="animate-pulse space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <div className="space-y-2 border-b border-border pb-5">
        <div className="h-3.5 w-24 rounded bg-muted" />
        <div className="h-7 w-32 rounded bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-10 w-full rounded-xl bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-10 w-full rounded-xl bg-muted" />
      </div>
      <div className="h-11 w-full rounded-full bg-muted" />
    </div>
  );
}

export default async function RegisterPage() {
  const t = await getTranslations('Register');

  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <Suspense
        fallback={<RegisterFormSkeleton ariaLabel={t('skeletonAria')} />}
      >
        <RegisterForm />
      </Suspense>
    </main>
  );
}
