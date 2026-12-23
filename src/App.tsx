import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ensureSeeded } from '@/database/seed';
import { AppShell } from '@/app/layouts/AppShell';
import { AppRoutes } from '@/app/router';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { DeveloperCredit } from '@/components/branding/DeveloperCredit';
import { BRAND } from '@/config/brand';

export function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureSeeded()
      .then(() => setReady(true))
      .catch((err) => {
        console.error('Database initialization failed:', err);
        setError(err instanceof Error ? err.message : 'Unable to initialise local browser database.');
      });
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6 text-center">
        <div className="max-w-md rounded-lg border border-border bg-card p-6 shadow-elevated space-y-3">
          <BrandLogo size="md" className="justify-center" />
          <h1 className="font-heading text-lg font-bold text-[#BF4448]">Local Database Error</h1>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center space-y-4">
        <BrandLogo size="lg" />
        <div className="space-y-1">
          <p className="font-heading text-sm font-semibold text-foreground">{BRAND.tagline}</p>
          <p className="text-xs text-muted-foreground">Preparing local relocation workspace…</p>
        </div>
        <div className="w-48 h-1.5 rounded-full bg-surface overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-primary animate-pulse" />
        </div>
        <DeveloperCredit className="pt-4" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppShell>
        <AppRoutes />
      </AppShell>
      <Toaster position="top-right" richColors closeButton />
    </BrowserRouter>
  );
}

export default App;
