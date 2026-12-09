'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type SubmitEvent } from 'react';
import { resolveSafeNextPath } from '@/components/LoginForm';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

const KNOWN_FIELDS = new Set(['username', 'email', 'password1', 'password2']);

export default function RegisterForm() {
  const { user, isLoading: isAuthLoading, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password1, setPassword1] = useState('');
  const [password2, setPassword2] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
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
        setFormError(nonFieldMessages.join(' '));
      }
      return;
    }

    setFormError(`註冊失敗（${result.error ?? '請稍後再試'}）`);
  }

  return (
    <section
      aria-label="會員註冊表單"
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <header className="space-y-2 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Create Account
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          註冊會員
        </h1>
        <p className="text-sm text-muted-foreground">
          建立 NOVA Shop 帳號，即時收藏喜愛商品並累積會員積分。
        </p>
      </header>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="register-username"
            className="block text-sm font-medium text-foreground"
          >
            帳號（Username）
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
            placeholder="請輸入英數字帳號"
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.username?.length
                ? 'border-destructive'
                : 'border-input'
            }`}
          />
          {fieldErrors.username?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {fieldErrors.username.join(' ')}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-foreground"
          >
            電子郵件（Email）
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
            placeholder="you@example.com"
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.email?.length ? 'border-destructive' : 'border-input'
            }`}
          />
          {fieldErrors.email?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {fieldErrors.email.join(' ')}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-password1"
            className="block text-sm font-medium text-foreground"
          >
            密碼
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
            placeholder="至少 8 碼，建議包含英數與符號"
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.password1?.length
                ? 'border-destructive'
                : 'border-input'
            }`}
          />
          {fieldErrors.password1?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {fieldErrors.password1.join(' ')}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-password2"
            className="block text-sm font-medium text-foreground"
          >
            確認密碼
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
            placeholder="請再次輸入相同密碼"
            className={`mt-2 w-full rounded-xl border bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none ${
              fieldErrors.password2?.length
                ? 'border-destructive'
                : 'border-input'
            }`}
          />
          {fieldErrors.password2?.length ? (
            <p className="mt-1.5 text-xs font-medium text-destructive">
              {fieldErrors.password2.join(' ')}
            </p>
          ) : null}
        </div>

        {formError && <Alert variant="error">{formError}</Alert>}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? '建立帳號中...' : '註冊並登入'}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        已經有帳號了？{' '}
        <Link
          href={loginHref}
          className="font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
        >
          前往登入
        </Link>
      </p>
    </section>
  );
}
