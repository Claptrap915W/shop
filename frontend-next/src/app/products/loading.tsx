const SKELETON_CARDS = [1, 2, 3, 4, 5, 6] as const;

export default function ProductsLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="animate-pulse">
        {/* 頁首標題骨架 */}
        <div className="border-b border-border pb-6">
          <div className="h-3 w-24 rounded bg-muted" />
          <div className="mt-3 h-8 w-48 rounded-lg bg-muted" />
          <div className="mt-2 h-4 w-72 rounded bg-muted" />
        </div>

        {/* 左側篩選 + 右側 6 張商品卡片骨架 */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-6 rounded-2xl border border-border bg-surface p-5">
            <div className="space-y-3">
              <div className="h-4 w-20 rounded bg-muted" />
              <div className="h-10 w-full rounded-lg bg-muted" />
            </div>
            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-10 rounded-lg bg-muted" />
                <div className="h-10 rounded-lg bg-muted" />
              </div>
              <div className="h-10 w-full rounded-full bg-muted" />
            </div>
            <div className="space-y-2.5 border-t border-border pt-5">
              <div className="h-4 w-20 rounded bg-muted" />
              <div className="h-8 w-full rounded-lg bg-muted" />
              <div className="h-8 w-5/6 rounded-lg bg-muted" />
              <div className="h-8 w-4/6 rounded-lg bg-muted" />
              <div className="h-8 w-5/6 rounded-lg bg-muted" />
            </div>
          </aside>

          <section>
            <div className="mb-6 flex items-center justify-between">
              <div className="h-5 w-36 rounded bg-muted" />
              <div className="h-5 w-20 rounded bg-muted" />
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {SKELETON_CARDS.map((card) => (
                <div
                  key={card}
                  className="overflow-hidden rounded-2xl border border-border bg-surface"
                >
                  <div className="aspect-square w-full bg-muted" />
                  <div className="space-y-3 p-4">
                    <div className="h-5 w-16 rounded-full bg-muted" />
                    <div className="h-5 w-3/4 rounded bg-muted" />
                    <div className="h-4 w-24 rounded bg-muted" />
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
