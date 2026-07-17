import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { normalizeEmail, trimString } from '../../common/transformers/string.transformers';

export const PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

export class SignupDto {
  @ApiProperty({ example: 'Caleb Obode', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  @Transform(trimString)
  name!: string;

  @ApiProperty({ example: 'caleb@example.com' })
  @IsEmail()
  @Transform(normalizeEmail)
  email!: string;

  @ApiProperty({ example: 'StrongPass123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(PASSWORD_PATTERN, {
    message:
      'password must contain at least one uppercase letter, one lowercase letter, one number and one symbol',
  })
  password!: string;
}
