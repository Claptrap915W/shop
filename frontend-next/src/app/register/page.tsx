import type { Metadata } from 'next';
import { Suspense } from 'react';
import RegisterForm from '@/components/RegisterForm';

export const metadata: Metadata = {
  title: '註冊會員',
  description: '註冊 NOVA Shop 會員帳號，收藏喜愛服飾並累積會員積分。',
};

function RegisterFormSkeleton() {
  return (
    <div
      aria-label="載入註冊表單中"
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

export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <Suspense fallback={<RegisterFormSkeleton />}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
