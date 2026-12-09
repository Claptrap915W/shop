'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState, type SubmitEvent } from 'react';
import { resolveSafeNextPath } from '@/components/LoginForm';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const KNOWN_FIELDS = new Set(['username', 'email', 'password1', 'password2']);

type RegisterFormErrorState =
  | { kind: 'nonField'; messages: string[] }
  | { kind: 'failed'; detail: string | null }
  | null;

type RegisterErrorKey =
  | 'usernameExists'
  | 'passwordMismatch'
  | 'passwordTooShort'
  | 'passwordTooCommon'
  | 'passwordNumeric'
  | 'invalidEmail'
  | 'required';

function matchDjangoRegisterError(message: string): RegisterErrorKey | null {
  const normalized = message.replace(/\u2019/g, "'").trim();
  if (normalized === 'A user with that username already exists.') {
    return 'usernameExists';
  }
  if (normalized === "The two password fields didn't match.") {
    return 'passwordMismatch';
  }
  if (
    normalized ===
    'This password is too short. It must contain at least 8 characters.'
  ) {
    return 'passwordTooShort';
  }
  if (normalized === 'This password is too common.') {
    return 'passwordTooCommon';
  }
  if (normalized === 'This password is entirely numeric.') {
    return 'passwordNumeric';
  }
  if (normalized === 'Enter a valid email address.') {
    return 'invalidEmail';
  }
  if (normalized === 'This field is required.') {
    return 'required';
  }
  return null;
}

export default function RegisterForm() {
  const t = useTranslations('Register');
  const tCommon = useTranslations('Common');
  const { user, isLoading: isAuthLoading, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<RegisterFormErrorState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawNext = searchParams.get('next');
  const nextPath = resolveSafeNextPath(rawNext);
  const loginHref = rawNext
    ? `/login?next=${encodeURIComponent(nextPath)}`
    : '/login';

  useEffect(() => {
    if (!isAuthLoading && user && !isSubmitting) {
      router.replace(nextPath);
    }
  }, [isAuthLoading, user, isSubmitting, router, nextPath]);

  function clearFieldError(field: string) {
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function translateMessages(messages: string[]): string {
    return messages
      .map((msg) => {
        const key = matchDjangoRegisterError(msg);
        return key ? t(`errors.${key}`) : msg;
      })
      .join(' ');
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    const result = await register({
      username: username.trim(),
      email: email.trim(),
      password1,
      password2,
    });

    if (!result.error && result.data) {
      router.replace(nextPath);
      return;
    }

    setIsSubmitting(false);

    if (result.status === 400 && result.fieldErrors) {
      setFieldErrors(result.fieldErrors);

      const nonFieldMessages: string[] = [];
      for (const [key, messages] of Object.entries(result.fieldErrors)) {
        if (!KNOWN_FIELDS.has(key)) {
          nonFieldMessages.push(...messages);
        }
      }
      if (nonFieldMessages.length > 0) {
        setFormError({ kind: 'nonField', messages: nonFieldMessages });
      }
      return;
    }

    setFormError({ kind: 'failed', detail: result.error });
  }

  const renderedFormError = formError
    ? formError.kind === 'nonField'
      ? translateMessages(formError.messages)
      : t('errors.failed', {
          detail: formError.detail ?? tCommon('tryAgainLater'),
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
            htmlFor="register-username"
            className="block text-sm font-medium text-foreground"
          >
            {t('usernameLabel')}
          </label>
          <input
            id="register-username"
            name="username"
            type="text"
            autoComplete="username"
            required
            value={username}
            aria-invalid={Boolean(fieldErrors.username?.length)}
            onChange={(e) => {
              setUsername(e.target.value);
              clearFieldError('username');
            }}
            placeholder={t('usernamePlaceholder')}
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.username?.length
                ? 'border-destructive'
                : 'border-input'
            }`}
          />
          {fieldErrors.username?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {translateMessages(fieldErrors.username)}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-foreground"
          >
            {t('emailLabel')}
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            aria-invalid={Boolean(fieldErrors.email?.length)}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            placeholder={t('emailPlaceholder')}
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.email?.length ? 'border-destructive' : 'border-input'
            }`}
          />
          {fieldErrors.email?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {translateMessages(fieldErrors.email)}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-password1"
            className="block text-sm font-medium text-foreground"
          >
            {t('password1Label')}
          </label>
          <input
            id="register-password1"
            name="password1"
            type="password"
            autoComplete="new-password"
            required
            value={password1}
            aria-invalid={Boolean(fieldErrors.password1?.length)}
            onChange={(e) => {
              setPassword1(e.target.value);
              clearFieldError('password1');
            }}
            placeholder={t('password1Placeholder')}
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.password1?.length
                ? 'border-destructive'
                : 'border-input'
            }`}
          />
          {fieldErrors.password1?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {translateMessages(fieldErrors.password1)}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-password2"
            className="block text-sm font-medium text-foreground"
          >
            {t('password2Label')}
          </label>
          <input
            id="register-password2"
            name="password2"
            type="password"
            autoComplete="new-password"
            required
            value={password2}
            aria-invalid={Boolean(fieldErrors.password2?.length)}
            onChange={(e) => {
              setPassword2(e.target.value);
              clearFieldError('password2');
            }}
            placeholder={t('password2Placeholder')}
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.password2?.length
                ? 'border-destructive'
                : 'border-input'
            }`}
          />
          {fieldErrors.password2?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {translateMessages(fieldErrors.password2)}
            </p>
          ) : null}
        </div>

        {renderedFormError && <Alert variant="error">{renderedFormError}</Alert>}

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
        {t('hasAccount')}{' '}
        <Link
          href={loginHref}
          className="font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
        >
          {t('loginLink')}
        </Link>
      </p>
    </section>
  );
}
