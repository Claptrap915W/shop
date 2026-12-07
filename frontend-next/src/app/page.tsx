import Link from 'next/link';
import ProductCard from '@/components/ui/ProductCard';
import { fetchCategories, fetchProducts } from '@/lib/api';

export const dynamic = 'force-dynamic';

interface ServiceHighlight {
  title: string;
  description: string;
  href: string;
  cta: string;
}

const SERVICE_HIGHLIGHTS: readonly ServiceHighlight[] = [
  {
    title: '快速本地配送',
    description: '現貨 1 – 2 個工作天內寄出，香港本地消費滿 HK$ 500 即享免運優惠。',
    href: '/shipping',
    cta: '查看配送方式',
  },
  {
    title: '即時規格與庫存',
    description: '每款服飾清楚呈現顏色、尺寸與即時庫存數量，避免下單後臨時缺貨。',
    href: '/products',
    cta: '立即挑選商品',
  },
  {
    title: '14 天安心退換',
    description: '吊牌完整且未經穿戴下水，簽收後 14 天內皆可申請退貨或更換尺碼。',
    href: '/faqs',
    cta: '閱讀常見問題',
  },
];

export default async function HomePage() {
  const [productsResult, categoriesResult] = await Promise.all([
    fetchProducts({ page: 1 }),
    fetchCategories(),
  ]);

  const productsData = productsResult.data;
  const products = productsData?.results ?? [];
  const categories = categoriesResult.data ?? [];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
      {/* 主視覺 Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 px-6 py-12 text-white shadow-sm sm:px-12 sm:py-16 dark:border-zinc-800">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-zinc-200">
              NOVA SHOP · NEW SEASON
            </span>
            {productsData && (
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-200">
                全館現正上架 {productsData.count} 款商品
              </span>
            )}
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
            為日常穿搭打造的
            <br />
            簡約機能選物
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
            嚴選耐穿布料與俐落版型，搭配清楚透明的顏色、尺寸與庫存資訊，讓你輕鬆找到每天都想穿出門的基礎單品。
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              瀏覽全部商品
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              認識品牌理念
            </Link>
          </div>
        </div>
      </section>

      {/* 分類快速捷徑 */}
      {categories.length > 0 && (
        <section aria-label="熱門分類">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 sm:text-xl dark:text-zinc-50">
              依分類探索
            </h2>
            <Link
              href="/products"
              className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
            >
              全部篩選 →
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/products"
              className="rounded-full border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              全部商品
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
              >
                <span>{cat.name}</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  {cat.total_product_count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 精選上架商品 */}
      <section aria-label="精選商品">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">
              精選上架商品
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              最新同步商店目錄，點擊商品即可檢視完整顏色與尺寸資訊。
            </p>
          </div>
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold text-zinc-900 transition-colors hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
          >
            查看全部 →
          </Link>
        </div>

        {productsResult.error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            目前無法取得商品資料（{productsResult.error}），請確認後端 API 服務是否已啟動。
          </div>
        )}

        {!productsResult.error && products.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-10 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
            <p className="text-base font-medium text-zinc-800 dark:text-zinc-200">
              目前尚未上架任何精選商品
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              歡迎稍後再回來看看，或先瀏覽我們的品牌與購物說明。
            </p>
          </div>
        )}

        {!productsResult.error && products.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={index === 0}
              />
            ))}
          </div>
        )}
      </section>

      {/* 購物保障 */}
      <section
        aria-label="購物服務承諾"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {SERVICE_HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="flex flex-col rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              {item.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {item.description}
            </p>
            <Link
              href={item.href}
              className="mt-4 self-start text-xs font-semibold text-zinc-900 underline underline-offset-4 hover:text-zinc-600 dark:text-zinc-100 dark:hover:text-zinc-300"
            >
              {item.cta}
            </Link>
          </div>
        ))}
      </section>
    </main>
  );
}
