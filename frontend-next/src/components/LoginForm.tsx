'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type SubmitEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export function resolveSafeNextPath(rawNext: string | null): string {
  if (!rawNext) {
    return '/dashboard';
  }
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\')
  ) {
    return '/dashboard';
  }
  if (
    trimmed === '/login' ||
    trimmed.startsWith('/login?') ||
    trimmed === '/register' ||
    trimmed.startsWith('/register?')
  ) {
    return '/dashboard';
  }
  return trimmed;
}

type LoginErrorState =
  | { kind: 'missingCredentials' }
  | { kind: 'invalidCredentials' }
  | { kind: 'failed'; detail: string | null }
  | null;

export default function LoginForm() {
  const t = useTranslations('Login');
  const tCommon = useTranslations('Common');
  const { user, isLoading: isAuthLoading, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorState, setErrorState] = useState<LoginErrorState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawNext = searchParams.get('next');
  const nextPath = resolveSafeNextPath(rawNext);
  const registerHref = rawNext
    ? `/register?next=${encodeURIComponent(nextPath)}`
    : '/register';

  useEffect(() => {
    if (!isAuthLoading && user && !isSubmitting) {
      router.replace(nextPath);
    }
  }, [isAuthLoading, user, isSubmitting, router, nextPath]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setErrorState({ kind: 'missingCredentials' });
      return;
    }

    setIsSubmitting(true);
    setErrorState(null);

    const result = await login({
      username: trimmedUsername,
      password,
    });

    if (!result.error && result.data) {
      router.replace(nextPath);
      return;
    }

    setIsSubmitting(false);

    if (result.status === 401) {
      setErrorState({ kind: 'invalidCredentials' });
      return;
    }

    setErrorState({ kind: 'failed', detail: result.error });
  }

  const renderedError = errorState
    ? errorState.kind === 'missingCredentials'
      ? t('errors.missingCredentials')
      : errorState.kind === 'invalidCredentials'
        ? t('errors.invalidCredentials')
        : t('errors.failed', {
            detail: errorState.detail ?? tCommon('tryAgainLater'),
          })
    : null;

  return (
    <section
      aria-label={t('sectionAria')}
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <header className="space-y-2 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {t('eyebrow')}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t('heading')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
      </header>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="login-username"
            className="block text-sm font-medium text-foreground"
          >
            {t('usernameLabel')}
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t('usernamePlaceholder')}
            className="mt-2 w-full rounded-xl border border-input bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-foreground"
          >
            {t('passwordLabel')}
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('passwordPlaceholder')}
            className="mt-2 w-full rounded-xl border border-input bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        {renderedError && <Alert variant="error">{renderedError}</Alert>}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        {t('noAccount')}{' '}
        <Link
          href={registerHref}
          className="font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
        >
          {t('registerLink')}
        </Link>
      </p>
    </section>
  );
}
