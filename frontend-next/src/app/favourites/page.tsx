import type { Metadata } from 'next';
import FavouritesView from '@/components/FavouritesView';
import RequireAuth from '@/components/RequireAuth';

export const metadata: Metadata = {
  title: '我的收藏',
  description: '檢視並管理你收藏的 NOVA Shop 服飾單品。',
};

export default function FavouritesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <RequireAuth>
        <FavouritesView />
      </RequireAuth>
    </main>
  );
}
