import type { Metadata } from 'next';
import DashboardView from '@/components/DashboardView';
import RequireAuth from '@/components/RequireAuth';

export const metadata: Metadata = {
  title: '會員中心',
  description: '檢視 NOVA Shop 會員基本資訊、目前積分、VIP 等級與收藏統計。',
};

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <DashboardView />
      </RequireAuth>
    </main>
  );
}
