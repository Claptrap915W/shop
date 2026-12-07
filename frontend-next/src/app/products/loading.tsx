const SKELETON_CARDS = [1, 2, 3, 4, 5, 6] as const;

export default function ProductsLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="animate-pulse">
        {/* 頁首標題骨架 */}
        <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
          <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-3 h-8 w-48 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-2 h-4 w-72 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>

        {/* 左側篩選 + 右側 6 張商品卡片骨架 */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-3">
              <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-10 w-full rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-10 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-10 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              </div>
              <div className="h-10 w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="space-y-2.5 border-t border-zinc-200 pt-5 dark:border-zinc-800">
              <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-8 w-full rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-8 w-5/6 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-8 w-4/6 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-8 w-5/6 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            </div>
          </aside>

          <section>
            <div className="mb-6 flex items-center justify-between">
              <div className="h-5 w-36 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-5 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {SKELETON_CARDS.map((card) => (
                <div
                  key={card}
                  className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-square w-full bg-zinc-200 dark:bg-zinc-800" />
                  <div className="space-y-3 p-4">
                    <div className="h-5 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-5 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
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
