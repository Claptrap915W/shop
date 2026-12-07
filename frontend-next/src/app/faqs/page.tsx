import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '常見問題',
  description: '查詢 NOVA Shop 訂購流程、尺碼挑選、庫存狀態、運送時間與退換貨常見問題。',
};

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: '如何確認商品的顏色與尺寸是否還有現貨？',
    answer:
      '進入商品詳情頁後選擇喜愛的顏色，頁面會即時列出對應尺寸的現貨狀態；缺貨尺寸會反灰無法點選，庫存少於 3 件時也會提前提示。',
  },
  {
    question: '下單後多久會安排出貨？',
    answer:
      '現貨訂單於付款確認後 1 至 2 個工作天內完成包裝寄出，香港本地配送通常於寄出後 1 至 3 個工作天送達。',
  },
  {
    question: '未註冊會員可以先將商品加入購物車嗎？',
    answer:
      '可以。訪客狀態下即可自由瀏覽並將商品加入購物車，待準備結帳或管理收藏與訂單紀錄時再登入或註冊會員。',
  },
  {
    question: '收到商品後如果不合身，可以申請退換貨嗎？',
    answer:
      '只要商品保持吊牌完整、未下水且無穿戴痕跡，自簽收日起 14 天內皆可申請退換貨，詳細規則請見運送與退換貨說明頁。',
  },
  {
    question: '可以使用哪些方式搜尋想找的商品？',
    answer:
      '您可以透過頂部搜尋欄或商品頁的篩選條件，輸入商品名稱、顏色、尺寸、SKU 編號，或搭配分類與價格區間快速篩選。',
  },
];

export default function FaqsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Frequently Asked Questions
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        常見問題
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        整理購物前最常遇到的疑問，點擊下方題目即可展開完整解答。
      </p>

      <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-surface">
        {FAQ_ITEMS.map((item, index) => (
          <details key={item.question} open={index === 0} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground sm:text-base">
              <span>{item.question}</span>
              <span className="shrink-0 text-muted-foreground/70 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/50 p-6">
        <p className="text-sm text-muted-foreground">
          想了解詳細運費、配送時效與退換貨流程？
        </p>
        <Link
          href="/shipping"
          className="rounded-full border border-input bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          查看運送與退換貨說明
        </Link>
      </div>
    </main>
  );
}
