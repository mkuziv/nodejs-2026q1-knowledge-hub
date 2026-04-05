import { IsString, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../users.model';

export class CreateUserDto {
  @IsString()
  login: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsEnum(UserRole, {
    message: 'Valid role required',
  })
  role?: UserRole;
}
export class UpdatePasswordDto {
  @IsString()
  oldPassword: string;

  @IsString()
  newPassword: string;
}
