import type { Metadata } from 'next';
import CheckoutView from '@/components/CheckoutView';
import RequireAuth from '@/components/RequireAuth';

export const metadata: Metadata = {
  title: '結帳付款',
  description: '確認收件資訊與模擬信用卡付款，完成 NOVA Shop 訂單。',
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <CheckoutView />
      </RequireAuth>
    </main>
  );
}
