import { Transform } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { normalizeEmail } from '../../common/transformers/string.transformers';

export class LoginDto {
  @ApiProperty({ example: 'caleb@example.com' })
  @IsEmail()
  @Transform(normalizeEmail)
  email!: string;

  @ApiProperty({ example: 'StrongPass123!' })
  @IsString()
  @MinLength(8)
  password!: string;
}
