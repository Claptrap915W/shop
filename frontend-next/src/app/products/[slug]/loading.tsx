export default function ProductDetailLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="animate-pulse">
        {/* 麵包屑骨架 */}
        <div className="mb-6 flex items-center gap-2">
          <div className="h-3 w-10 rounded bg-muted" />
          <div className="h-3 w-16 rounded bg-muted" />
          <div className="h-3 w-28 rounded bg-muted" />
        </div>

        {/* 左圖右規格雙欄骨架 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-4">
            <div className="aspect-square w-full rounded-2xl border border-border bg-muted" />
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              <div className="aspect-square rounded-xl border border-border bg-muted" />
              <div className="aspect-square rounded-xl border border-border bg-muted" />
              <div className="aspect-square rounded-xl border border-border bg-muted" />
              <div className="aspect-square rounded-xl border border-border bg-muted" />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="h-6 w-20 rounded-full bg-muted" />
              <div className="h-9 w-3/4 rounded-lg bg-muted" />
              <div className="h-8 w-32 rounded-lg bg-muted" />
            </div>

            <div className="space-y-3">
              <div className="h-4 w-28 rounded bg-muted" />
              <div className="flex flex-wrap gap-2.5">
                <div className="h-10 w-24 rounded-full bg-muted" />
                <div className="h-10 w-24 rounded-full bg-muted" />
                <div className="h-10 w-24 rounded-full bg-muted" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-4 w-32 rounded bg-muted" />
              <div className="flex flex-wrap gap-2">
                <div className="h-10 w-14 rounded-xl bg-muted" />
                <div className="h-10 w-14 rounded-xl bg-muted" />
                <div className="h-10 w-14 rounded-xl bg-muted" />
                <div className="h-10 w-14 rounded-xl bg-muted" />
              </div>
              <div className="h-4 w-48 rounded bg-muted" />
            </div>

            <div className="h-12 w-full rounded-full bg-muted" />

            <div className="space-y-2.5 border-t border-border pt-6">
              <div className="h-4 w-20 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-5/6 rounded bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
