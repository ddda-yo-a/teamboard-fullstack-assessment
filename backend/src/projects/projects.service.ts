import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus } from '../tasks/schemas/task.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, ProjectDocument } from './schemas/project.schema';
import { DeleteResponse, ProjectListItem, ProjectResponse } from './projects.types';

type ProjectLean = {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

type TaskSummaryAggregate = {
  _id: Types.ObjectId;
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  completedTasks: number;
};

type ProjectSearchFilter = {
  owner: Types.ObjectId;
  $or?: Array<{ name: RegExp } | { description: RegExp }>;
};

function toObjectId(value: string): Types.ObjectId | null {
  return Types.ObjectId.isValid(value) ? new Types.ObjectId(value) : null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function notFound(): NotFoundException {
  return new NotFoundException('Project not found');
}

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private readonly projectModel: Model<ProjectDocument>,
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
  ) {}

  async create(ownerId: string, dto: CreateProjectDto): Promise<ProjectResponse> {
    const ownerObjectId = toObjectId(ownerId);
    if (!ownerObjectId) {
      throw notFound();
    }

    const project = await this.projectModel.create({
      name: dto.name,
      description: dto.description,
      owner: ownerObjectId,
    });

    return this.toProjectResponse(project);
  }

  async findAll(ownerId: string, query: ProjectQueryDto): Promise<ProjectListItem[]> {
    const ownerObjectId = toObjectId(ownerId);
    if (!ownerObjectId) {
      return [];
    }

    const filter: ProjectSearchFilter = { owner: ownerObjectId };
    if (query.search) {
      const search = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ name: search }, { description: search }];
    }

    const projects = await this.projectModel
      .find(filter)
      .sort({ updatedAt: -1 })
      .lean<ProjectLean[]>()
      .exec();

    if (projects.length === 0) {
      return [];
    }

    const projectIds = projects.map((project) => project._id);
    const summaries = await this.taskModel.aggregate<TaskSummaryAggregate>([
      { $match: { project: { $in: projectIds } } },
      {
        $group: {
          _id: '$project',
          totalTasks: { $sum: 1 },
          todoTasks: {
            $sum: { $cond: [{ $eq: ['$status', TaskStatus.TODO] }, 1, 0] },
          },
          inProgressTasks: {
            $sum: { $cond: [{ $eq: ['$status', TaskStatus.IN_PROGRESS] }, 1, 0] },
          },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', TaskStatus.COMPLETED] }, 1, 0] },
          },
        },
      },
    ]);

    const summaryByProject = new Map(
      summaries.map((summary) => [
        summary._id.toString(),
        {
          totalTasks: summary.totalTasks,
          todoTasks: summary.todoTasks,
          inProgressTasks: summary.inProgressTasks,
          completedTasks: summary.completedTasks,
        },
      ]),
    );

    return projects.map((project) => ({
      ...this.toProjectResponse(project),
      ...(summaryByProject.get(project._id.toString()) ?? {
        totalTasks: 0,
        todoTasks: 0,
        inProgressTasks: 0,
        completedTasks: 0,
      }),
    }));
  }

  async findOne(ownerId: string, projectId: string): Promise<ProjectResponse> {
    const project = await this.findOwnedProjectOrThrow(ownerId, projectId);
    return this.toProjectResponse(project);
  }

  async update(
    ownerId: string,
    projectId: string,
    dto: UpdateProjectDto,
  ): Promise<ProjectResponse> {
    await this.findOwnedProjectOrThrow(ownerId, projectId);

    const project = await this.projectModel
      .findByIdAndUpdate(projectId, dto, { new: true })
      .lean<ProjectLean>()
      .exec();

    if (!project) {
      throw notFound();
    }

    return this.toProjectResponse(project);
  }

  async delete(ownerId: string, projectId: string): Promise<DeleteResponse> {
    const project = await this.findOwnedProjectOrThrow(ownerId, projectId);

    await this.projectModel.deleteOne({ _id: project._id }).exec();
    // Standalone local MongoDB keeps setup simple, so this is an explicit two-operation cascade.
    await this.taskModel.deleteMany({ project: project._id }).exec();

    return { deleted: true };
  }

  async findOwnedProjectOrThrow(ownerId: string, projectId: string): Promise<ProjectLean> {
    const ownerObjectId = toObjectId(ownerId);
    const projectObjectId = toObjectId(projectId);
    if (!ownerObjectId || !projectObjectId) {
      throw notFound();
    }

    const project = await this.projectModel
      .findOne({ _id: projectObjectId, owner: ownerObjectId })
      .lean<ProjectLean>()
      .exec();

    if (!project) {
      throw notFound();
    }

    return project;
  }

  private toProjectResponse(project: ProjectDocument | ProjectLean): ProjectResponse {
    return {
      id: project._id.toString(),
      name: project.name,
      description: project.description,
      owner: project.owner.toString(),
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
