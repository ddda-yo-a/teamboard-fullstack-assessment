import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/transformers/string.transformers';

export class ProjectQueryDto {
  @ApiPropertyOptional({ example: 'website', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Transform(trimString)
  search?: string;
}
