import Link from 'next/link';
import { PRODUCTS_PAGE_SIZE } from '@/lib/api';

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize?: number;
  buildHref: (page: number) => string;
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
}: PaginationProps) {
  const totalPages = Math.ceil(totalCount / pageSize);
  if (totalPages <= 1) {
    return null;
  }

  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const tokens = getPageTokens(safeCurrent, totalPages);
  const hasPrev = safeCurrent > 1;
  const hasNext = safeCurrent < totalPages;

  return (
    <nav
      aria-label="商品分頁"
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-6 sm:flex-row dark:border-zinc-800"
    >
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        第 {safeCurrent} / {totalPages} 頁（共 {totalCount} 件商品）
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={buildHref(safeCurrent - 1)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            上一頁
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="cursor-not-allowed rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-600"
          >
            上一頁
          </span>
        )}

        {tokens.map((token) => {
          if (token === 'ellipsis-left' || token === 'ellipsis-right') {
            return (
              <span
                key={token}
                className="px-2 py-1.5 text-sm text-zinc-400 dark:text-zinc-500"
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
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
              }`}
            >
              {token}
            </Link>
          );
        })}

        {hasNext ? (
          <Link
            href={buildHref(safeCurrent + 1)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            下一頁
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="cursor-not-allowed rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-sm font-medium text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-600"
          >
            下一頁
          </span>
        )}
      </div>
    </nav>
  );
}
