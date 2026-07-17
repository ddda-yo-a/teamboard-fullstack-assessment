import { screen } from '@testing-library/react';
import { ProjectList } from './ProjectList';
import { renderWithProviders } from '../../test/render';

describe('ProjectList', () => {
  it('renders the empty state', () => {
    renderWithProviders(
      <ProjectList projects={[]} onCreate={() => undefined} onEdit={() => undefined} onDelete={() => undefined} />,
    );

    expect(screen.getByRole('heading', { name: /no projects yet/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create project/i })).toBeInTheDocument();
  });
});
