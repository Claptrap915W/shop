import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '運送與退換貨說明',
  description: '了解 NOVA Shop 的配送方式、運費標準、出貨時效與 14 天退換貨申請流程。',
};

interface ShippingOption {
  name: string;
  eta: string;
  fee: string;
  note: string;
}

const SHIPPING_OPTIONS: readonly ShippingOption[] = [
  {
    name: '香港本地標準配送',
    eta: '出貨後 1 – 3 個工作天',
    fee: 'HK$ 35（滿 HK$ 500 免運）',
    note: '支援住宅、工商地址及指定智能櫃／自取點。',
  },
  {
    name: '特快配送',
    eta: '出貨後 1 個工作天內',
    fee: 'HK$ 75',
    note: '每日下午 2:00 前完成付款之現貨訂單當日優先安排寄出。',
  },
  {
    name: '指定門市自取',
    eta: '備貨通知後 14 天內取件',
    fee: '免運費',
    note: '收到取貨通知後出示訂單編號即可領取。',
  },
];

const RETURN_RULES: readonly string[] = [
  '自商品簽收日起 14 天內，如尺碼不合或商品有瑕疵，皆可申請一次退貨或換貨。',
  '退換商品須保持全新狀態：未下水、無異味與穿戴痕跡，且原始吊牌與包裝完整。',
  '基於衛生考量，貼身衣物與已拆封配件恕不接受非瑕疵因素之退換貨。',
  '退貨商品經倉儲檢驗無誤後，款項將於 5 – 7 個工作天內退回原付款方式。',
];

export default function ShippingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Shipping &amp; Returns
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        運送與退換貨說明
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        所有現貨訂單皆於確認付款後 1 – 2 個工作天內安排出貨，以下為配送選項與售後規範。
      </p>

      <section aria-label="配送方式" className="mt-10">
        <h2 className="text-lg font-semibold text-foreground">
          配送方式與時效
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SHIPPING_OPTIONS.map((option) => (
            <div
              key={option.name}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <h3 className="text-base font-semibold text-foreground">
                {option.name}
              </h3>
              <p className="mt-2 text-sm font-medium text-accent">
                {option.fee}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                預計送達：{option.eta}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {option.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label="退換貨政策"
        className="mt-12 rounded-xl border border-border bg-surface p-6"
      >
        <h2 className="text-lg font-semibold text-foreground">
          14 天鑑賞期與退換貨須知
        </h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
          {RETURN_RULES.map((rule) => (
            <li key={rule} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <Link
          href="/products"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85"
        >
          開始逛逛商品
        </Link>
        <Link
          href="/faqs"
          className="rounded-full border border-input px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          回到常見問題
        </Link>
      </div>
    </main>
  );
}