import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/transformers/string.transformers';
import { TaskPriority, TaskStatus } from '../schemas/task.schema';

export class TaskQueryDto {
  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ example: 'authentication', maxLength: 160 })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  @Transform(trimString)
  search?: string;
}
