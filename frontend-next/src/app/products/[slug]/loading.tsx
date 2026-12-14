import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        {/* 麵包屑骨架 */}
        <div className="mb-6 flex items-center gap-2">
          <Skeleton className="h-3 w-10 rounded" />
          <Skeleton className="h-3 w-16 rounded" />
          <Skeleton className="h-3 w-28 rounded" />
        </div>

        {/* 左圖右規格雙欄骨架 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-4">
            <Skeleton className="aspect-[3/4] w-full rounded-2xl border border-border" />
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              <Skeleton className="aspect-square rounded-xl border border-border" />
              <Skeleton className="aspect-square rounded-xl border border-border" />
              <Skeleton className="aspect-square rounded-xl border border-border" />
              <Skeleton className="aspect-square rounded-xl border border-border" />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-9 w-3/4 rounded-lg" />
              <Skeleton className="h-8 w-32 rounded-lg" />
            </div>

            <div className="space-y-3">
              <Skeleton className="h-4 w-28 rounded" />
              <div className="flex flex-wrap gap-2.5">
                <Skeleton className="h-10 w-24 rounded-full" />
                <Skeleton className="h-10 w-24 rounded-full" />
                <Skeleton className="h-10 w-24 rounded-full" />
              </div>
            </div>

            <div className="space-y-3">
              <Skeleton className="h-4 w-32 rounded" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-10 w-14 rounded-xl" />
                <Skeleton className="h-10 w-14 rounded-xl" />
                <Skeleton className="h-10 w-14 rounded-xl" />
                <Skeleton className="h-10 w-14 rounded-xl" />
              </div>
              <Skeleton className="h-4 w-48 rounded" />
            </div>

            <Skeleton className="h-12 w-full rounded-full" />

            <div className="space-y-2.5 border-t border-border pt-6">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-5/6 rounded" />
              <Skeleton className="h-4 w-2/3 rounded" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
