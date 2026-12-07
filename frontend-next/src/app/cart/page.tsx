import type { Metadata } from 'next';
import CartView from '@/components/CartView';

export const metadata: Metadata = {
  title: '購物車',
  description: '檢視已選購的服飾規格、調整數量或前往結帳。',
};

export default function CartPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <CartView />
    </main>
  );
}
