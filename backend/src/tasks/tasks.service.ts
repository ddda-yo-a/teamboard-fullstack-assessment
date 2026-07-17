import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ProjectsService } from '../projects/projects.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskQueryDto } from './dto/task-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument } from './schemas/task.schema';
import { DeleteResponse, TaskResponse } from './tasks.types';

type TaskLean = {
  _id: Types.ObjectId;
  title: string;
  description?: string;
  status: Task['status'];
  priority: Task['priority'];
  dueDate?: Date;
  project: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

type TaskSearchFilter = {
  project: Types.ObjectId;
  status?: Task['status'];
  priority?: Task['priority'];
  $or?: Array<{ title: RegExp } | { description: RegExp }>;
};

function toObjectId(value: string): Types.ObjectId | null {
  return Types.ObjectId.isValid(value) ? new Types.ObjectId(value) : null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function notFound(): NotFoundException {
  return new NotFoundException('Task not found');
}

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<TaskDocument>,
    private readonly projectsService: ProjectsService,
  ) {}

  async create(userId: string, projectId: string, dto: CreateTaskDto): Promise<TaskResponse> {
    const project = await this.projectsService.findOwnedProjectOrThrow(userId, projectId);
    const task = await this.taskModel.create({
      ...dto,
      project: project._id,
    });

    return this.toTaskResponse(task);
  }

  async findAllForProject(
    userId: string,
    projectId: string,
    query: TaskQueryDto,
  ): Promise<TaskResponse[]> {
    const project = await this.projectsService.findOwnedProjectOrThrow(userId, projectId);
    const filter: TaskSearchFilter = { project: project._id };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.priority) {
      filter.priority = query.priority;
    }

    if (query.search) {
      const search = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ title: search }, { description: search }];
    }

    const tasks = await this.taskModel
      .find(filter)
      .sort({ createdAt: -1 })
      .lean<TaskLean[]>()
      .exec();

    return tasks.map((task) => this.toTaskResponse(task));
  }

  async findOne(userId: string, taskId: string): Promise<TaskResponse> {
    const task = await this.findOwnedTaskOrThrow(userId, taskId);
    return this.toTaskResponse(task);
  }

  async update(userId: string, taskId: string, dto: UpdateTaskDto): Promise<TaskResponse> {
    await this.findOwnedTaskOrThrow(userId, taskId);

    const task = await this.taskModel
      .findByIdAndUpdate(taskId, dto, { new: true })
      .lean<TaskLean>()
      .exec();

    if (!task) {
      throw notFound();
    }

    return this.toTaskResponse(task);
  }

  async delete(userId: string, taskId: string): Promise<DeleteResponse> {
    const task = await this.findOwnedTaskOrThrow(userId, taskId);
    await this.taskModel.deleteOne({ _id: task._id }).exec();
    return { deleted: true };
  }

  private async findOwnedTaskOrThrow(userId: string, taskId: string): Promise<TaskLean> {
    const taskObjectId = toObjectId(taskId);
    if (!taskObjectId) {
      throw notFound();
    }

    const task = await this.taskModel.findById(taskObjectId).lean<TaskLean>().exec();
    if (!task) {
      throw notFound();
    }

    try {
      await this.projectsService.findOwnedProjectOrThrow(userId, task.project.toString());
    } catch {
      throw notFound();
    }

    return task;
  }

  private toTaskResponse(task: TaskDocument | TaskLean): TaskResponse {
    return {
      id: task._id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      project: task.project.toString(),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }
}
