import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import OrderDetailView from '@/components/OrderDetailView';
import RequireAuth from '@/components/RequireAuth';

interface OrderDetailPageProps {
  params: Promise<{ orderNo: string }>;
}

export async function generateMetadata({
  params,
}: OrderDetailPageProps): Promise<Metadata> {
  const [{ orderNo }, t] = await Promise.all([
    params,
    getTranslations('Metadata'),
  ]);
  const decodedOrderNo = decodeURIComponent(orderNo);
  return {
    title: t('orderDetailTitle', { orderNo: decodedOrderNo }),
    description: t('orderDetailDescription', { orderNo: decodedOrderNo }),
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
