import type { Metadata } from 'next';
import RegisterForm from '@/components/RegisterForm';

export const metadata: Metadata = {
  title: '註冊會員',
  description: '註冊 NOVA Shop 會員帳號，收藏喜愛服飾並累積會員積分。',
};

export default function RegisterPage() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <RegisterForm />
    </main>
  );
}
