import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as tasksApi from '../../api/tasks-api';
import { projectKeys } from '../projects/useProjects';

export const taskKeys = {
  list: (projectId: string, filters: tasksApi.TaskFilters) =>
    ['projects', projectId, 'tasks', filters] as const,
};

export function useTasks(projectId: string, filters: tasksApi.TaskFilters) {
  return useQuery({
    queryKey: taskKeys.list(projectId, filters),
    queryFn: () => tasksApi.listTasks(projectId, filters),
    enabled: Boolean(projectId),
  });
}

export function useCreateTask(projectId: string, filters: tasksApi.TaskFilters) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: tasksApi.TaskPayload) => tasksApi.createTask(projectId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId, filters) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
    },
  });
}

export function useUpdateTask(projectId: string, filters: tasksApi.TaskFilters) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: string; payload: tasksApi.TaskUpdatePayload }) =>
      tasksApi.updateTask(taskId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId, filters) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}

export function useDeleteTask(projectId: string, filters: tasksApi.TaskFilters) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tasksApi.deleteTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.list(projectId, filters) });
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
    },
  });
}
