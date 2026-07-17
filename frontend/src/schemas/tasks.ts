import { z } from 'zod';
import { TaskPriority, TaskStatus } from '../types/api';

export const taskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(160, 'Task title is too long'),
  description: z.string().trim().max(2000, 'Description is too long').optional(),
  status: z.enum(TaskStatus),
  priority: z.enum(TaskPriority),
  dueDate: z.string().optional(),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
