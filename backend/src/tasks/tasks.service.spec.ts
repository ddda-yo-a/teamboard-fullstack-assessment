import { NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { ProjectsService } from '../projects/projects.service';
import { TaskDocument, TaskPriority, TaskStatus } from './schemas/task.schema';
import { TasksService } from './tasks.service';

type ExecQuery<T> = {
  lean: () => {
    exec: () => Promise<T>;
  };
};

type TaskModelMock = {
  findById: jest.Mock<ExecQuery<unknown>, [unknown]>;
};

type ProjectsServiceMock = jest.Mocked<Pick<ProjectsService, 'findOwnedProjectOrThrow'>>;

describe('TasksService', () => {
  it('prevents task access through a project owned by someone else', async () => {
    const taskId = new Types.ObjectId();
    const projectId = new Types.ObjectId();
    const taskModel: TaskModelMock = {
      findById: jest.fn<ExecQuery<unknown>, [unknown]>(() => ({
        lean: () => ({
          exec: () =>
            Promise.resolve({
              _id: taskId,
              title: 'Private task',
              status: TaskStatus.TODO,
              priority: TaskPriority.MEDIUM,
              project: projectId,
              createdAt: new Date('2026-01-01T00:00:00.000Z'),
              updatedAt: new Date('2026-01-01T00:00:00.000Z'),
            }),
        }),
      })),
    };
    const projectsService: ProjectsServiceMock = {
      findOwnedProjectOrThrow: jest.fn().mockRejectedValue(new NotFoundException('Project not found')),
    };
    const service = new TasksService(
      taskModel as unknown as Model<TaskDocument>,
      projectsService as unknown as ProjectsService,
    );

    await expect(service.findOne(new Types.ObjectId().toString(), taskId.toString())).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
