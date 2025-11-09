import type { ReactNode } from 'react';
import { HeriaLogo } from './heria-logo';
import Link from 'next/link';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 left-4">
        <Link href="/" className="flex items-center gap-2 text-primary">
          <HeriaLogo className="h-8 w-8" />
          <span className="text-xl font-bold font-headline">Heria AI</span>
        </Link>
      </div>
      <div className="w-full max-w-sm">
        {children}
      </div>
    </div>
  );
}
