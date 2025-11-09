import type { ReactNode } from 'react';
import Link from 'next/link';
import { HeriaLogo } from '@/components/heria-logo';
import { UserNav } from '@/components/user-nav';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 flex h-16 items-center gap-4 border-b border-white/10 bg-background/80 backdrop-blur-xl px-4 md:px-6 z-50">
        <Link href="/dashboard" className="flex items-center gap-2">
          <HeriaLogo className="h-7 w-7" />
          <span className="text-xl font-bold font-headline text-primary">Heria AI</span>
        </Link>
        <div className="ml-auto">
          <UserNav />
        </div>
      </header>
      <main className="flex-1 container mx-auto p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
