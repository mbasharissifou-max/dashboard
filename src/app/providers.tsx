'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-right"
        richColors={false}
        toastOptions={{
          classNames: {
            toast:
              'rounded-control! border! border-[rgba(30,58,95,0.1)]! bg-white! shadow-card! font-sans!',
            title: 'text-navy! font-bold! text-sm!',
            description: 'text-text-muted! text-xs!',
            success: 'data-[type=success]:[&_[data-icon]]:text-success!',
            error: 'data-[type=error]:[&_[data-icon]]:text-danger!',
          },
        }}
      />
    </QueryClientProvider>
  );
}