import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as projectsApi from '../../api/projects-api';
import { getApiErrorMessage } from '../../api/api-client';

export const projectKeys = {
  all: ['projects'] as const,
  list: (filters: projectsApi.ProjectFilters) => ['projects', filters] as const,
  detail: (projectId: string) => ['projects', projectId] as const,
};

export function useProjects(filters: projectsApi.ProjectFilters) {
  return useQuery({
    queryKey: projectKeys.list(filters),
    queryFn: () => projectsApi.listProjects(filters),
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => projectsApi.getProject(projectId),
    enabled: Boolean(projectId),
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.createProject,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
    onError: (error) => {
      throw new Error(getApiErrorMessage(error));
    },
  });
}

export function useUpdateProject(projectId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: projectsApi.ProjectPayload) => {
      if (!projectId) {
        throw new Error('Project ID is required');
      }
      return projectsApi.updateProject(projectId, payload);
    },
    onSuccess: (project) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(project.id) });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: projectsApi.deleteProject,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}
