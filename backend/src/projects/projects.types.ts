export type ProjectTaskSummary = {
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
};

export type ProjectResponse = {
  id: string;
  name: string;
  description?: string;
  owner: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ProjectListItem = ProjectResponse & ProjectTaskSummary;

export type DeleteResponse = {
  deleted: true;
};
