'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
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

export default function LoginForm() {
  const { user, isLoading: isAuthLoading, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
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
      setErrorMessage('請輸入帳號與密碼。');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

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
      setErrorMessage('帳號或密碼錯誤，請重新確認後再試。');
      return;
    }

    setErrorMessage(`登入失敗（${result.error ?? '請稍後再試'}）`);
  }

  return (
    <section
      aria-label="會員登入表單"
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <header className="space-y-2 border-b border-border pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Member Login
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          會員登入
        </h1>
        <p className="text-sm text-muted-foreground">
          登入後即可管理收藏清單、查看會員積分與 VIP 等級。
        </p>
      </header>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="login-username"
            className="block text-sm font-medium text-foreground"
          >
            帳號（Username）
          </label>
          <input
            id="login-username"
            name="username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="請輸入會員帳號"
            className="mt-2 w-full rounded-xl border border-input bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-foreground"
          >
            密碼
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="請輸入密碼"
            className="mt-2 w-full rounded-xl border border-input bg-muted/50 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        {errorMessage && <Alert variant="error">{errorMessage}</Alert>}

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? '登入中...' : '登入'}
        </Button>
      </form>

      <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        還沒有帳號？{' '}
        <Link
          href={registerHref}
          className="font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground"
        >
          立即註冊
        </Link>
      </p>
    </section>
  );
}
