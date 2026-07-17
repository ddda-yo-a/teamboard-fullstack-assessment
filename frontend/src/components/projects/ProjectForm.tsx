import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Project } from '../../types/api';
import { ProjectFormValues, projectSchema } from '../../schemas/projects';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';

type ProjectFormProps = {
  project?: Project;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (values: ProjectFormValues) => void;
};

export function ProjectForm({
  project,
  isPending,
  onCancel,
  onSubmit,
}: ProjectFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name ?? '',
      description: project?.description ?? '',
    },
  });

  useEffect(() => {
    reset({
      name: project?.name ?? '',
      description: project?.description ?? '',
    });
  }, [project, reset]);

  return (
    <form className="stack" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <Input label="Project name" error={errors.name?.message} {...register('name')} />
      <Textarea
        label="Description"
        error={errors.description?.message}
        {...register('description')}
      />
      <div className="form-actions">
        <Button disabled={isPending} onClick={onCancel} variant="secondary">
          Cancel
        </Button>
        <Button disabled={isPending} type="submit">
          {isPending ? 'Saving...' : 'Save project'}
        </Button>
      </div>
    </form>
  );
}
