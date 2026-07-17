import { Edit, FolderOpen, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectListItem } from '../../types/api';
import { formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

type ProjectListProps = {
  projects: ProjectListItem[];
  onCreate: () => void;
  onEdit: (project: ProjectListItem) => void;
  onDelete: (project: ProjectListItem) => void;
};

export function ProjectList({
  projects,
  onCreate,
  onEdit,
  onDelete,
}: ProjectListProps): React.JSX.Element {
  if (projects.length === 0) {
    return (
      <EmptyState
        title="No projects yet"
        description="Create your first project to start organizing tasks."
        action={<Button onClick={onCreate}>Create project</Button>}
      />
    );
  }

  return (
    <div className="grid project-grid">
      {projects.map((project) => {
        const completion =
          project.totalTasks > 0
            ? Math.round((project.completedTasks / project.totalTasks) * 100)
            : 0;

        return (
          <article className="project-card" key={project.id}>
            <div>
              <h2>{project.name}</h2>
              <p className="muted">
                {project.description ? project.description.slice(0, 160) : 'No description'}
              </p>
            </div>
            <div className="badge-row">
              <span className="badge">{project.totalTasks} tasks</span>
              <span className="badge badge--progress">{project.inProgressTasks} active</span>
              <span className="badge badge--done">{completion}% complete</span>
            </div>
            <p className="muted">Updated {formatDate(project.updatedAt)}</p>
            <div className="card-actions">
              <Link className="button button--primary" to={`/projects/${project.id}`}>
                <FolderOpen size={17} />
                Open
              </Link>
              <Button icon={<Edit size={17} />} onClick={() => onEdit(project)} variant="secondary">
                Edit
              </Button>
              <Button icon={<Trash2 size={17} />} onClick={() => onDelete(project)} variant="danger">
                Delete
              </Button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
