import { NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { TaskDocument } from '../tasks/schemas/task.schema';
import { ProjectDocument } from './schemas/project.schema';
import { ProjectsService } from './projects.service';

type ExecQuery<T> = {
  lean: () => {
    exec: () => Promise<T>;
  };
};

type ProjectModelMock = {
  findOne: jest.Mock<ExecQuery<unknown>, [unknown]>;
};

describe('ProjectsService', () => {
  it('scopes project access by owner', async () => {
    const projectModel: ProjectModelMock = {
      findOne: jest.fn<ExecQuery<unknown>, [unknown]>(() => ({
        lean: () => ({
          exec: () => Promise.resolve(null),
        }),
      })),
    };
    const taskModel = {} as Model<TaskDocument>;
    const service = new ProjectsService(
      projectModel as unknown as Model<ProjectDocument>,
      taskModel,
    );

    const ownerId = new Types.ObjectId().toString();
    const projectId = new Types.ObjectId().toString();

    await expect(service.findOwnedProjectOrThrow(ownerId, projectId)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    expect(projectModel.findOne).toHaveBeenCalledWith({
      _id: new Types.ObjectId(projectId),
      owner: new Types.ObjectId(ownerId),
    });
  });
});
