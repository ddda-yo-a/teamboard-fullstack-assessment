import { apiClient } from './api-client';
import { DeleteResponse, Task, TaskPriority, TaskStatus } from '../types/api';

export type TaskFilters = {
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
  search?: string;
};

export type TaskPayload = {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
};

export type TaskUpdatePayload = Partial<TaskPayload>;

export async function listTasks(projectId: string, filters: TaskFilters): Promise<Task[]> {
  const response = await apiClient.get<Task[]>(`/projects/${projectId}/tasks`, {
    params: {
      status: filters.status || undefined,
      priority: filters.priority || undefined,
      search: filters.search || undefined,
    },
  });
  return response.data;
}

export async function createTask(projectId: string, payload: TaskPayload): Promise<Task> {
  const response = await apiClient.post<Task>(`/projects/${projectId}/tasks`, payload);
  return response.data;
}

export async function getTask(taskId: string): Promise<Task> {
  const response = await apiClient.get<Task>(`/tasks/${taskId}`);
  return response.data;
}

export async function updateTask(taskId: string, payload: TaskUpdatePayload): Promise<Task> {
  const response = await apiClient.patch<Task>(`/tasks/${taskId}`, payload);
  return response.data;
}

export async function deleteTask(taskId: string): Promise<DeleteResponse> {
  const response = await apiClient.delete<DeleteResponse>(`/tasks/${taskId}`);
  return response.data;
}
