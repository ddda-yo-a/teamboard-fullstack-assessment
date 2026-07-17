import MockAdapter from 'axios-mock-adapter';
import { apiClient } from './api-client';
import { createProject } from './projects-api';

describe('projects-api', () => {
  it('creates a project through the API client', async () => {
    const mock = new MockAdapter(apiClient);
    const project = {
      id: 'project-id',
      name: 'Website redesign',
      description: 'Refresh the marketing site',
      owner: 'user-id',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    mock.onPost('/projects').reply(201, project);

    await expect(
      createProject({ name: 'Website redesign', description: 'Refresh the marketing site' }),
    ).resolves.toEqual(project);
  });
});
