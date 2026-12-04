import Image from 'next/image';
import { DJANGO_API_ORIGIN, toProxyMediaPath } from '@/lib/api';
import type { PaginatedResponse, ProductListItem } from '@/types/api';

export const dynamic = 'force-dynamic';

async function getProducts(): Promise<{
  data: PaginatedResponse<ProductListItem> | null;
  error: string | null;
}> {
  try {
    const res = await fetch(`${DJANGO_API_ORIGIN}/api/v1/products/`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return { data: null, error: `API ${res.status}: ${res.statusText}` };
    }
    const data = (await res.json()) as PaginatedResponse<ProductListItem>;
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to connect to Django API',
    };
  }
}

export default async function HomePage() {
  const { data, error } = await getProducts();

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Phase 1 Connectivity Verification
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            NOVA Shop — Live Products
          </h1>
          {data && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              Total active products: {data.count}
            </span>
          )}
        </div>
      </header>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          Failed to connect to <code>{DJANGO_API_ORIGIN}/api/v1/products/</code>: {error}
        </div>
      )}

      {!error && data && data.results.length === 0 && (
        <p className="text-sm text-zinc-500">No active products found.</p>
      )}

      {!error && data && data.results.length > 0 && (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.results.map((product, index) => {
            const imgSrc = toProxyMediaPath(product.image);
            return (
              <li
                key={product.id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="relative aspect-square w-full bg-zinc-100 dark:bg-zinc-800">
                  {imgSrc ? (
                    <Image
                      src={imgSrc}
                      alt={product.name}
                      fill
                      loading={index === 0 ? 'eager' : undefined}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-zinc-400">
                      No image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  {product.category && (
                    <span className="inline-block rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {product.category.name}
                    </span>
                  )}
                  <h2 className="mt-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    HK$ {product.base_price}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
