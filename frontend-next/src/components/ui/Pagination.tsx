import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { PRODUCTS_PAGE_SIZE } from '@/lib/api';

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize?: number;
  buildHref: (page: number) => string;
  ariaLabel?: string;
  unitLabel?: string;
}

type PageToken = number | 'ellipsis-left' | 'ellipsis-right';

function getPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const tokens: PageToken[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push('ellipsis-left');
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }

  if (windowEnd < totalPages - 1) {
    tokens.push('ellipsis-right');
  }

  tokens.push(totalPages);
  return tokens;
}

export default function Pagination({
  currentPage,
  totalCount,
  pageSize = PRODUCTS_PAGE_SIZE,
  buildHref,
  ariaLabel,
  unitLabel,
}: PaginationProps) {
  const t = useTranslations('Pagination');
  const totalPages = Math.ceil(totalCount / pageSize);
  if (totalPages <= 1) {
    return null;
  }

  const resolvedAriaLabel = ariaLabel ?? t('defaultAria');
  const resolvedUnitLabel = unitLabel ?? t('defaultUnit');
  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const tokens = getPageTokens(safeCurrent, totalPages);
  const hasPrev = safeCurrent > 1;
  const hasNext = safeCurrent < totalPages;

  return (
    <nav
      aria-label={resolvedAriaLabel}
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
    >
      <p className="text-xs text-muted-foreground">
        {t('summary', {
          current: safeCurrent,
          totalPages,
          totalCount,
          unit: resolvedUnitLabel,
        })}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={buildHref(safeCurrent - 1)}
            className="rounded-lg border border-input bg-surface px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {t('prev')}
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="cursor-not-allowed rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm font-medium text-muted-foreground/70"
          >
            {t('prev')}
          </span>
        )}

        {tokens.map((token) => {
          if (token === 'ellipsis-left' || token === 'ellipsis-right') {
            return (
              <span
                key={token}
                className="px-2 py-1.5 text-sm text-muted-foreground/70"
              >
                …
              </span>
            );
          }

          const isCurrent = token === safeCurrent;
          return (
            <Link
              key={token}
              href={buildHref(token)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`min-w-9 rounded-lg px-3 py-1.5 text-center text-sm font-medium transition-colors ${
                isCurrent
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-input bg-surface text-foreground hover:bg-muted'
              }`}
            >
              {token}
            </Link>
          );
        })}

        {hasNext ? (
          <Link
            href={buildHref(safeCurrent + 1)}
            className="rounded-lg border border-input bg-surface px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {t('next')}
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="cursor-not-allowed rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm font-medium text-muted-foreground/70"
          >
            {t('next')}
          </span>
        )}
      </div>
    </nav>
  );
}
