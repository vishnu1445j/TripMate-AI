import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';
import { SampleBudget } from './SampleBudget';

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-5 sm:px-10">
        <Logo />
        <main className="mx-auto grid w-full max-w-sm flex-1 content-start gap-7 py-10 sm:content-center">
          <Outlet />
        </main>
      </div>
      <aside className="hidden place-items-center bg-[#00495a] p-10 text-white lg:grid">
        <SampleBudget />
      </aside>
    </div>
  );
}
