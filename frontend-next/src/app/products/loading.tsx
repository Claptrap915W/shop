import { Skeleton } from '@/components/ui/skeleton';

const SKELETON_CARDS = [1, 2, 3, 4, 5, 6] as const;

export default function ProductsLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        {/* 頁首標題骨架 */}
        <div className="border-b border-border pb-6">
          <Skeleton className="h-3 w-24 rounded" />
          <Skeleton className="mt-3 h-8 w-48 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-72 rounded" />
        </div>

        {/* 左側篩選 + 右側 6 張商品卡片骨架 */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-6 rounded-2xl border border-border bg-surface p-5">
            <div className="space-y-3">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-4 w-24 rounded" />
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-10 rounded-lg" />
                <Skeleton className="h-10 rounded-lg" />
              </div>
              <Skeleton className="h-10 w-full rounded-full" />
            </div>
            <div className="space-y-2.5 border-t border-border pt-5">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-8 w-full rounded-lg" />
              <Skeleton className="h-8 w-5/6 rounded-lg" />
              <Skeleton className="h-8 w-4/6 rounded-lg" />
              <Skeleton className="h-8 w-5/6 rounded-lg" />
            </div>
          </aside>

          <section>
            <div className="mb-6 flex items-center justify-between">
              <Skeleton className="h-5 w-36 rounded" />
              <Skeleton className="h-5 w-20 rounded" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {SKELETON_CARDS.map((card) => (
                <div
                  key={card}
                  className="overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <Skeleton className="aspect-[3/4] w-full rounded-none" />
                  <div className="space-y-3 p-4">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-3/4 rounded" />
                    <Skeleton className="h-4 w-24 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
