import { ArrowLeft, Edit, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { ProjectForm } from '../components/projects/ProjectForm';
import { TaskForm } from '../components/tasks/TaskForm';
import { TaskList } from '../components/tasks/TaskList';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Select } from '../components/ui/Select';
import { Spinner } from '../components/ui/Spinner';
import { getApiErrorMessage } from '../api/api-client';
import {
  useDeleteProject,
  useProject,
  useUpdateProject,
} from '../features/projects/useProjects';
import {
  useCreateTask,
  useDeleteTask,
  useTasks,
  useUpdateTask,
} from '../features/tasks/useTasks';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { ProjectFormValues } from '../schemas/projects';
import { TaskFormValues } from '../schemas/tasks';
import { Task, TaskPriority, TaskStatus } from '../types/api';
import { toOptionalIsoDate } from '../utils/format';

function cleanProjectValues(values: ProjectFormValues): ProjectFormValues {
  return {
    name: values.name.trim(),
    description: values.description?.trim() || undefined,
  };
}

function cleanTaskValues(values: TaskFormValues) {
  return {
    title: values.title.trim(),
    description: values.description?.trim() || undefined,
    status: values.status,
    priority: values.priority,
    dueDate: toOptionalIsoDate(values.dueDate),
  };
}

const statusFilterOptions = [
  { value: '', label: 'All statuses' },
  { value: TaskStatus.TODO, label: 'To do' },
  { value: TaskStatus.IN_PROGRESS, label: 'In progress' },
  { value: TaskStatus.COMPLETED, label: 'Completed' },
];

const priorityFilterOptions = [
  { value: '', label: 'All priorities' },
  { value: TaskPriority.LOW, label: 'Low' },
  { value: TaskPriority.MEDIUM, label: 'Medium' },
  { value: TaskPriority.HIGH, label: 'High' },
];

export function ProjectDetailsPage(): React.JSX.Element {
  const { projectId = '' } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TaskStatus | ''>('');
  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [isProjectEditOpen, setIsProjectEditOpen] = useState(false);
  const [isProjectDeleteOpen, setIsProjectDeleteOpen] = useState(false);
  const [isTaskCreateOpen, setIsTaskCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const debouncedSearch = useDebouncedValue(search);
  const taskFilters = useMemo(
    () => ({
      search: debouncedSearch.trim() || undefined,
      status,
      priority,
    }),
    [debouncedSearch, priority, status],
  );

  const projectQuery = useProject(projectId);
  const tasksQuery = useTasks(projectId, taskFilters);
  const updateProjectMutation = useUpdateProject(projectId);
  const deleteProjectMutation = useDeleteProject();
  const createTaskMutation = useCreateTask(projectId, taskFilters);
  const updateTaskMutation = useUpdateTask(projectId, taskFilters);
  const deleteTaskMutation = useDeleteTask(projectId, taskFilters);
  const tasks = tasksQuery.data ?? [];
  const taskSummary = tasks.reduce(
    (summary, task) => ({
      total: summary.total + 1,
      todo: summary.todo + (task.status === TaskStatus.TODO ? 1 : 0),
      inProgress: summary.inProgress + (task.status === TaskStatus.IN_PROGRESS ? 1 : 0),
      completed: summary.completed + (task.status === TaskStatus.COMPLETED ? 1 : 0),
    }),
    { total: 0, todo: 0, inProgress: 0, completed: 0 },
  );

  async function updateProject(values: ProjectFormValues): Promise<void> {
    await updateProjectMutation.mutateAsync(cleanProjectValues(values));
    setIsProjectEditOpen(false);
  }

  async function deleteProject(): Promise<void> {
    await deleteProjectMutation.mutateAsync(projectId);
    void navigate('/dashboard', { replace: true });
  }

  async function createTask(values: TaskFormValues): Promise<void> {
    await createTaskMutation.mutateAsync(cleanTaskValues(values));
    setIsTaskCreateOpen(false);
  }

  async function updateTask(values: TaskFormValues): Promise<void> {
    if (!editingTask) {
      return;
    }

    await updateTaskMutation.mutateAsync({
      taskId: editingTask.id,
      payload: cleanTaskValues(values),
    });
    setEditingTask(null);
  }

  async function deleteTask(): Promise<void> {
    if (!deletingTask) {
      return;
    }

    await deleteTaskMutation.mutateAsync(deletingTask.id);
    setDeletingTask(null);
  }

  function changeTaskStatus(task: Task, nextStatus: TaskStatus): void {
    void updateTaskMutation.mutateAsync({
      taskId: task.id,
      payload: {
        status: nextStatus,
      },
    });
  }

  return (
    <AppShell>
      <Link className="back-link" to="/dashboard">
        <ArrowLeft size={17} />
        Back to dashboard
      </Link>

      {projectQuery.isLoading ? <Spinner label="Loading project" /> : null}
      {projectQuery.isError ? <Alert tone="error">{getApiErrorMessage(projectQuery.error)}</Alert> : null}

      {projectQuery.data ? (
        <>
          <section className="page-title">
            <div>
              <h1>{projectQuery.data.name}</h1>
              <p>{projectQuery.data.description || 'No description'}</p>
            </div>
            <div className="card-actions">
              <Button icon={<Edit size={17} />} onClick={() => setIsProjectEditOpen(true)} variant="secondary">
                Edit project
              </Button>
              <Button icon={<Trash2 size={17} />} onClick={() => setIsProjectDeleteOpen(true)} variant="danger">
                Delete project
              </Button>
            </div>
          </section>

          <section className="grid summary-grid" aria-label="Task summary">
            <div className="summary-card">
              <strong>{taskSummary.total}</strong>
              <span>Total</span>
            </div>
            <div className="summary-card">
              <strong>{taskSummary.todo}</strong>
              <span>To do</span>
            </div>
            <div className="summary-card">
              <strong>{taskSummary.inProgress}</strong>
              <span>In progress</span>
            </div>
            <div className="summary-card">
              <strong>{taskSummary.completed}</strong>
              <span>Completed</span>
            </div>
          </section>

          <section className="toolbar" aria-label="Task filters">
            <Input
              label="Search tasks"
              placeholder="Search title or description"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Select
              label="Status"
              options={statusFilterOptions}
              value={status}
              onChange={(event) => setStatus(event.target.value as TaskStatus | '')}
            />
            <Select
              label="Priority"
              options={priorityFilterOptions}
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority | '')}
            />
            <Button icon={<Plus size={18} />} onClick={() => setIsTaskCreateOpen(true)}>
              Add task
            </Button>
          </section>

          {tasksQuery.isLoading ? <Spinner label="Loading tasks" /> : null}
          {tasksQuery.isError ? <Alert tone="error">{getApiErrorMessage(tasksQuery.error)}</Alert> : null}
          {updateTaskMutation.isError ? (
            <Alert tone="error">{getApiErrorMessage(updateTaskMutation.error)}</Alert>
          ) : null}
          {createTaskMutation.isError ? (
            <Alert tone="error">{getApiErrorMessage(createTaskMutation.error)}</Alert>
          ) : null}
          {deleteTaskMutation.isError ? (
            <Alert tone="error">{getApiErrorMessage(deleteTaskMutation.error)}</Alert>
          ) : null}

          {!tasksQuery.isLoading && !tasksQuery.isError ? (
            <TaskList
              tasks={tasks}
              isUpdating={updateTaskMutation.isPending}
              onCreate={() => setIsTaskCreateOpen(true)}
              onEdit={setEditingTask}
              onDelete={setDeletingTask}
              onStatusChange={changeTaskStatus}
            />
          ) : null}

          <Modal
            isOpen={isProjectEditOpen}
            onClose={() => setIsProjectEditOpen(false)}
            title="Edit project"
          >
            <ProjectForm
              project={projectQuery.data}
              isPending={updateProjectMutation.isPending}
              onCancel={() => setIsProjectEditOpen(false)}
              onSubmit={(values) => {
                void updateProject(values);
              }}
            />
          </Modal>
        </>
      ) : null}

      <Modal isOpen={isTaskCreateOpen} onClose={() => setIsTaskCreateOpen(false)} title="Add task">
        <TaskForm
          isPending={createTaskMutation.isPending}
          onCancel={() => setIsTaskCreateOpen(false)}
          onSubmit={(values) => {
            void createTask(values);
          }}
        />
      </Modal>

      <Modal isOpen={Boolean(editingTask)} onClose={() => setEditingTask(null)} title="Edit task">
        <TaskForm
          task={editingTask ?? undefined}
          isPending={updateTaskMutation.isPending}
          onCancel={() => setEditingTask(null)}
          onSubmit={(values) => {
            void updateTask(values);
          }}
        />
      </Modal>

      <ConfirmDialog
        title="Delete project"
        message={`Delete "${projectQuery.data?.name ?? 'this project'}" and all of its tasks?`}
        confirmLabel="Delete project"
        isOpen={isProjectDeleteOpen}
        isPending={deleteProjectMutation.isPending}
        onCancel={() => setIsProjectDeleteOpen(false)}
        onConfirm={() => {
          void deleteProject();
        }}
      />

      <ConfirmDialog
        title="Delete task"
        message={`Delete "${deletingTask?.title ?? 'this task'}"?`}
        confirmLabel="Delete task"
        isOpen={Boolean(deletingTask)}
        isPending={deleteTaskMutation.isPending}
        onCancel={() => setDeletingTask(null)}
        onConfirm={() => {
          void deleteTask();
        }}
      />
    </AppShell>
  );
}
