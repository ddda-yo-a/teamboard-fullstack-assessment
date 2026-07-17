import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { ProjectForm } from '../components/projects/ProjectForm';
import { ProjectList } from '../components/projects/ProjectList';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { getApiErrorMessage } from '../api/api-client';
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from '../features/projects/useProjects';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { ProjectFormValues } from '../schemas/projects';
import { ProjectListItem } from '../types/api';

function cleanProjectValues(values: ProjectFormValues): ProjectFormValues {
  return {
    name: values.name.trim(),
    description: values.description?.trim() || undefined,
  };
}

export function DashboardPage(): React.JSX.Element {
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectListItem | null>(null);
  const [deletingProject, setDeletingProject] = useState<ProjectListItem | null>(null);
  const debouncedSearch = useDebouncedValue(search);
  const filters = useMemo(() => ({ search: debouncedSearch.trim() || undefined }), [debouncedSearch]);
  const projectsQuery = useProjects(filters);
  const createProjectMutation = useCreateProject();
  const updateProjectMutation = useUpdateProject(editingProject?.id);
  const deleteProjectMutation = useDeleteProject();

  const projects = projectsQuery.data ?? [];
  const totals = projects.reduce(
    (summary, project) => ({
      projects: summary.projects + 1,
      tasks: summary.tasks + project.totalTasks,
      completed: summary.completed + project.completedTasks,
    }),
    { projects: 0, tasks: 0, completed: 0 },
  );

  async function createProject(values: ProjectFormValues): Promise<void> {
    await createProjectMutation.mutateAsync(cleanProjectValues(values));
    setIsCreateOpen(false);
  }

  async function updateProject(values: ProjectFormValues): Promise<void> {
    await updateProjectMutation.mutateAsync(cleanProjectValues(values));
    setEditingProject(null);
  }

  async function deleteProject(): Promise<void> {
    if (!deletingProject) {
      return;
    }

    await deleteProjectMutation.mutateAsync(deletingProject.id);
    setDeletingProject(null);
  }

  return (
    <AppShell>
      <section className="page-title">
        <div>
          <h1>Dashboard</h1>
          <p>Plan projects, track progress, and keep task ownership scoped to your account.</p>
        </div>
        <Button icon={<Plus size={18} />} onClick={() => setIsCreateOpen(true)}>
          Create project
        </Button>
      </section>

      <section className="grid summary-grid" aria-label="Project summary">
        <div className="summary-card">
          <strong>{totals.projects}</strong>
          <span>Projects</span>
        </div>
        <div className="summary-card">
          <strong>{totals.tasks}</strong>
          <span>Total tasks</span>
        </div>
        <div className="summary-card">
          <strong>{totals.completed}</strong>
          <span>Completed tasks</span>
        </div>
      </section>

      <section className="toolbar" aria-label="Project filters">
        <Input
          label="Search projects"
          placeholder="Search by name or description"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>

      {projectsQuery.isLoading ? <Spinner label="Loading projects" /> : null}
      {projectsQuery.isError ? (
        <Alert tone="error">{getApiErrorMessage(projectsQuery.error)}</Alert>
      ) : null}
      {createProjectMutation.isError ? (
        <Alert tone="error">{getApiErrorMessage(createProjectMutation.error)}</Alert>
      ) : null}
      {updateProjectMutation.isError ? (
        <Alert tone="error">{getApiErrorMessage(updateProjectMutation.error)}</Alert>
      ) : null}
      {deleteProjectMutation.isError ? (
        <Alert tone="error">{getApiErrorMessage(deleteProjectMutation.error)}</Alert>
      ) : null}

      {!projectsQuery.isLoading && !projectsQuery.isError ? (
        <ProjectList
          projects={projects}
          onCreate={() => setIsCreateOpen(true)}
          onEdit={setEditingProject}
          onDelete={setDeletingProject}
        />
      ) : null}

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create project">
        <ProjectForm
          isPending={createProjectMutation.isPending}
          onCancel={() => setIsCreateOpen(false)}
          onSubmit={(values) => {
            void createProject(values);
          }}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editingProject)}
        onClose={() => setEditingProject(null)}
        title="Edit project"
      >
        <ProjectForm
          project={editingProject ?? undefined}
          isPending={updateProjectMutation.isPending}
          onCancel={() => setEditingProject(null)}
          onSubmit={(values) => {
            void updateProject(values);
          }}
        />
      </Modal>

      <ConfirmDialog
        title="Delete project"
        message={`Delete "${deletingProject?.name ?? 'this project'}" and its tasks?`}
        confirmLabel="Delete project"
        isOpen={Boolean(deletingProject)}
        isPending={deleteProjectMutation.isPending}
        onCancel={() => setDeletingProject(null)}
        onConfirm={() => {
          void deleteProject();
        }}
      />
    </AppShell>
  );
}
