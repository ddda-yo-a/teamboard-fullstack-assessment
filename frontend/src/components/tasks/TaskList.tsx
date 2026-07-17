import { Edit, Trash2 } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../../types/api';
import { formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

type TaskListProps = {
  tasks: Task[];
  isUpdating: boolean;
  onCreate: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
};

const statusLabels: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'To do',
  [TaskStatus.IN_PROGRESS]: 'In progress',
  [TaskStatus.COMPLETED]: 'Completed',
};

const priorityLabels: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: 'Low',
  [TaskPriority.MEDIUM]: 'Medium',
  [TaskPriority.HIGH]: 'High',
};

function statusBadgeClass(status: TaskStatus): string {
  if (status === TaskStatus.COMPLETED) {
    return 'badge badge--done';
  }

  if (status === TaskStatus.IN_PROGRESS) {
    return 'badge badge--progress';
  }

  return 'badge';
}

function priorityBadgeClass(priority: TaskPriority): string {
  return priority === TaskPriority.HIGH ? 'badge badge--high' : 'badge';
}

export function TaskList({
  tasks,
  isUpdating,
  onCreate,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskListProps): React.JSX.Element {
  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks match this view"
        description="Add a task or adjust your filters to see more work."
        action={<Button onClick={onCreate}>Add task</Button>}
      />
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <article className="task-item" key={task.id}>
          <div className="stack">
            <div>
              <h3>{task.title}</h3>
              <p className="muted">{task.description || 'No description'}</p>
            </div>
            <div className="badge-row">
              <span className={statusBadgeClass(task.status)}>{statusLabels[task.status]}</span>
              <span className={priorityBadgeClass(task.priority)}>
                {priorityLabels[task.priority]} priority
              </span>
              <span className="badge">Due {formatDate(task.dueDate)}</span>
            </div>
          </div>
          <div className="task-actions">
            <select
              aria-label={`Change status for ${task.title}`}
              className="inline-select"
              disabled={isUpdating}
              value={task.status}
              onChange={(event) => onStatusChange(task, event.target.value as TaskStatus)}
            >
              <option value={TaskStatus.TODO}>To do</option>
              <option value={TaskStatus.IN_PROGRESS}>In progress</option>
              <option value={TaskStatus.COMPLETED}>Completed</option>
            </select>
            <Button icon={<Edit size={17} />} onClick={() => onEdit(task)} variant="secondary">
              Edit
            </Button>
            <Button icon={<Trash2 size={17} />} onClick={() => onDelete(task)} variant="danger">
              Delete
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
