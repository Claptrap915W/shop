'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';

interface RequireAuthProps {
  children: ReactNode;
}

function RequireAuthSkeleton({ ariaLabel }: { ariaLabel: string }) {
  return (
    <div aria-label={ariaLabel} className="space-y-6 animate-pulse">
      <div className="space-y-3 border-b border-border pb-6">
        <div className="h-3.5 w-24 rounded bg-muted" />
        <div className="h-8 w-48 rounded bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="h-44 rounded-2xl border border-border bg-surface p-6">
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="mt-4 h-8 w-40 rounded bg-muted" />
          <div className="mt-6 h-3 w-full rounded bg-muted" />
        </div>
        <div className="h-44 rounded-2xl border border-border bg-surface p-6">
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="mt-4 h-4 w-3/4 rounded bg-muted" />
          <div className="mt-3 h-4 w-1/2 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function RequireAuth({ children }: RequireAuthProps) {
  const t = useTranslations('RequireAuth');
  const { user, isLoading, shouldBypassAuthGuard } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading || user) {
      return;
    }
    if (shouldBypassAuthGuard(pathname)) {
      return;
    }
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const target = search ? `${pathname}${search}` : pathname;
    router.replace(`/login?next=${encodeURIComponent(target)}`);
  }, [isLoading, user, pathname, router, shouldBypassAuthGuard]);

  if (isLoading || !user) {
    return <RequireAuthSkeleton ariaLabel={t('verifyingAria')} />;
  }

  return <>{children}</>;
}
