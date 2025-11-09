import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HeriaLogo } from '@/components/heria-logo';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="p-4 flex justify-between items-center container mx-auto">
        <div className="flex items-center gap-2">
          <HeriaLogo className="h-8 w-8" />
          <span className="text-xl font-bold font-headline text-primary">Heria AI</span>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Sign Up</Link>
          </Button>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <div className="relative w-full max-w-4xl">
          <div className="relative z-10">
            <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight">
              Unlock Your Potential with <span className="text-primary">Heria AI</span>
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Your personal AI-powered fitness coach to guide you through every step of your fitness journey.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/signup">Get Started for Free</Link>
              </Button>
            </div>
          </div>
          <div
            className="absolute -top-1/4 -bottom-1/4 left-1/2 -translate-x-1/2 w-full max-w-3xl opacity-10"
            style={{
              background: 'radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />
        </div>
      </main>
      <footer className="p-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Heria AI. All Rights Reserved.
      </footer>
    </div>
  );
}
