import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

/**
 * API handler for User related endpoints
 * 
 * Endpoints:
 * - GET /users/profile - Get current user profile (protected)
 * - GET /users - Get all users (protected)
 */

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // Get current user profile (protected endpoint): GET /users/profile
  @Get('profile')
  @UseGuards(JwtAuthGuard) 
  async getProfile(@Request() request: any) {
    const userId = request.user._id || request.user.id;
    return this.usersService.findById(userId);
  }

  // Get all users (test endpoint for now): GET /users
  @Get()
  @UseGuards(JwtAuthGuard) 
  async getAllUsers() {
    return this.usersService.findAll();
  }
}
