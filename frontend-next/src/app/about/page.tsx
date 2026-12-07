import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '關於我們',
  description: '認識 NOVA Shop 的設計理念、布料挑選標準與顧客服務承諾。',
};

interface BrandValue {
  title: string;
  description: string;
}

const BRAND_VALUES: readonly BrandValue[] = [
  {
    title: '耐穿日常剪裁',
    description:
      '捨棄過度裝飾，專注於俐落版型與舒適肩線，讓每一件單品都能輕鬆融入通勤與週末穿搭。',
  },
  {
    title: '透明規格與庫存',
    description:
      '每款服飾皆標示清楚的顏色、尺寸與即時庫存狀態，挑選商品不再需要來回私訊確認。',
  },
  {
    title: '安心售後保障',
    description:
      '提供清楚透明的配送時程與 14 天鑑賞期退換貨機制，讓線上選購服飾與門市試穿一樣放心。',
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
        About NOVA Shop
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
        為日常而生的簡約服飾選物
      </h1>
      <p className="mt-5 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
        NOVA Shop 創立於香港，致力於以合理的價格提供高品質基礎款與季節選品。我們相信好衣服不該讓人花時間煩惱搭配，而是穿上就能自在出門的日常夥伴。
      </p>

      <section aria-label="品牌理念" className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {BRAND_VALUES.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {item.description}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex-1">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            準備好挑選你的日常單品了嗎？
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            前往商品目錄，依分類、關鍵字與預算快速找到合適款式。
          </p>
        </div>
        <Link
          href="/products"
          className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          瀏覽全部商品
        </Link>
      </div>
    </main>
  );
}