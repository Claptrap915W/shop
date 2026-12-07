import Link from 'next/link';

export default function ProductNotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl border border-dashed border-border bg-muted/50 px-6 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          404 · Not Found
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          找不到此商品
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          此商品可能已下架、更名或網址不存在，歡迎回到商品目錄挑選其他日常款式。
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85"
          >
            返回全部商品
          </Link>
          <Link
            href="/"
            className="rounded-full border border-input bg-surface px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            回到首頁
          </Link>
        </div>
      </div>
    </main>
  );
}
