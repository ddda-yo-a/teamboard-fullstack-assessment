import { apiClient } from './api-client';
import { DeleteResponse, Project, ProjectListItem } from '../types/api';

export type ProjectFilters = {
  search?: string;
};

export type ProjectPayload = {
  name: string;
  description?: string;
};

export async function listProjects(filters: ProjectFilters): Promise<ProjectListItem[]> {
  const response = await apiClient.get<ProjectListItem[]>('/projects', {
    params: {
      search: filters.search || undefined,
    },
  });
  return response.data;
}

export async function getProject(projectId: string): Promise<Project> {
  const response = await apiClient.get<Project>(`/projects/${projectId}`);
  return response.data;
}

export async function createProject(payload: ProjectPayload): Promise<Project> {
  const response = await apiClient.post<Project>('/projects', payload);
  return response.data;
}

export async function updateProject(projectId: string, payload: ProjectPayload): Promise<Project> {
  const response = await apiClient.patch<Project>(`/projects/${projectId}`, payload);
  return response.data;
}

export async function deleteProject(projectId: string): Promise<DeleteResponse> {
  const response = await apiClient.delete<DeleteResponse>(`/projects/${projectId}`);
  return response.data;
}
