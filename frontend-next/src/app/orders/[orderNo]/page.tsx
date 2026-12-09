import type { Metadata } from 'next';
import OrderDetailView from '@/components/OrderDetailView';
import RequireAuth from '@/components/RequireAuth';

interface OrderDetailPageProps {
  params: Promise<{ orderNo: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const { orderNo } = await params;
  const decodedOrderNo = decodeURIComponent(orderNo);
  return {
    title: `訂單 ${decodedOrderNo}`,
    description: `檢視 NOVA Shop 訂單 ${decodedOrderNo} 的商品快照、收件資訊與付款紀錄。`,
  };
}

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { orderNo } = await params;
  const decodedOrderNo = decodeURIComponent(orderNo);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <OrderDetailView orderNo={decodedOrderNo} />
      </RequireAuth>
    </main>
  );
}
