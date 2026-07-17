import { TaskPriority, TaskStatus } from './schemas/task.schema';

export type TaskResponse = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  project: string;
  createdAt: Date;
  updatedAt: Date;
};

export type DeleteResponse = {
  deleted: true;
};
