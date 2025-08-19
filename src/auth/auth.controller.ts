import { 
  Controller, 
  Post, 
  Put, 
  Body, 
  UseGuards, 
  Request,
  ValidationPipe,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { AuthService, LoginResponse } from './auth.service';
import { CreateUserDto, LoginUserDto, UpdatePasswordDto } from '../users/dto/user.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * API handler for authentication related endpoints
 * 
 * Endpoints:
 * - POST /auth/signup - User registration
 * - POST /auth/login - User login
 * - PUT /auth/update-password - Update user password (protected)
 */
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // User registration endpoint: POST /auth/signup
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  async signup(
    @Body(ValidationPipe) createUserDto: CreateUserDto,
  ): Promise<LoginResponse> {
    return this.authService.signup(createUserDto);
  }

  // User login endpoint: POST /auth/login
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(ValidationPipe) loginUserDto: LoginUserDto,
  ): Promise<LoginResponse> {
    return this.authService.login(loginUserDto);
  }

  // Update password endpoint (protected): PUT /auth/update-password
  @Put('update-password')
  @UseGuards(JwtAuthGuard) 
  @HttpCode(HttpStatus.OK)
  async updatePassword(
    @Request() request: any, 
    @Body(ValidationPipe) updatePasswordDto: UpdatePasswordDto,
  ): Promise<{ message: string }> {
    const userId = request.user._id || request.user.id;
    return this.authService.updatePassword(userId, updatePasswordDto);
  }
}
