import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { MemoryRouter, MemoryRouterProps } from 'react-router-dom';
import { render, RenderResult } from '@testing-library/react';
import { AuthProvider } from '../features/auth/AuthContext';

type RenderWithProvidersOptions = {
  routerProps?: MemoryRouterProps;
};

export function renderWithProviders(
  ui: ReactNode,
  options: RenderWithProvidersOptions = {},
): RenderResult {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter {...options.routerProps}>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}
