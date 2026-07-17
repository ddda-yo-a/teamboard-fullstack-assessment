import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../common/transformers/string.transformers';

export class CreateProjectDto {
  @ApiProperty({ example: 'Website redesign', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  @Transform(trimString)
  name!: string;

  @ApiPropertyOptional({ example: 'Launch a refreshed marketing site.', maxLength: 1_000 })
  @IsOptional()
  @IsString()
  @MaxLength(1_000)
  @Transform(trimString)
  description?: string;
}
