import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Task, TaskPriority, TaskStatus } from '../../types/api';
import { TaskFormValues, taskSchema } from '../../schemas/tasks';
import { toDateInputValue } from '../../utils/format';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

type TaskFormProps = {
  task?: Task;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (values: TaskFormValues) => void;
};

const statusOptions = [
  { value: TaskStatus.TODO, label: 'To do' },
  { value: TaskStatus.IN_PROGRESS, label: 'In progress' },
  { value: TaskStatus.COMPLETED, label: 'Completed' },
];

const priorityOptions = [
  { value: TaskPriority.LOW, label: 'Low' },
  { value: TaskPriority.MEDIUM, label: 'Medium' },
  { value: TaskPriority.HIGH, label: 'High' },
];

export function TaskForm({ task, isPending, onCancel, onSubmit }: TaskFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? TaskStatus.TODO,
      priority: task?.priority ?? TaskPriority.MEDIUM,
      dueDate: toDateInputValue(task?.dueDate),
    },
  });

  useEffect(() => {
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? TaskStatus.TODO,
      priority: task?.priority ?? TaskPriority.MEDIUM,
      dueDate: toDateInputValue(task?.dueDate),
    });
  }, [reset, task]);

  return (
    <form className="stack" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <Input label="Task title" error={errors.title?.message} {...register('title')} />
      <Textarea
        label="Description"
        error={errors.description?.message}
        {...register('description')}
      />
      <Select
        label="Status"
        options={statusOptions}
        error={errors.status?.message}
        {...register('status')}
      />
      <Select
        label="Priority"
        options={priorityOptions}
        error={errors.priority?.message}
        {...register('priority')}
      />
      <Input label="Due date" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
      <div className="form-actions">
        <Button disabled={isPending} onClick={onCancel} variant="secondary">
          Cancel
        </Button>
        <Button disabled={isPending} type="submit">
          {isPending ? 'Saving...' : 'Save task'}
        </Button>
      </div>
    </form>
  );
}
