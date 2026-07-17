import { screen } from '@testing-library/react';
import { AppRoutes } from './AppRoutes';
import { renderWithProviders } from '../test/render';

describe('ProtectedRoute', () => {
  it('redirects an unauthenticated user to login', async () => {
    renderWithProviders(<AppRoutes />, {
      routerProps: {
        initialEntries: ['/dashboard'],
      },
    });

    expect(await screen.findByRole('heading', { name: /log in to teamboard/i })).toBeInTheDocument();
  });
});
