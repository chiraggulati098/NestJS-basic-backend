import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// DTO for user reg
export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  username: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  password: string;
}

// DTO for user login
export class LoginUserDto {
  @IsNotEmpty()
  @IsString()
  usernameOrEmail: string; 

  @IsNotEmpty()
  @IsString()
  password: string;
}

// DTO for updating pass
export class UpdatePasswordDto {
  @IsNotEmpty()
  @IsString()
  currentPassword: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  newPassword: string;
}