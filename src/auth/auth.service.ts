import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { CreateUserDto, LoginUserDto, UpdatePasswordDto } from '../users/dto/user.dto';
import { User } from '../users/schemas/user.schema';
import { MailService } from '../mail/mail.service';

// Interface for JWT payload (what gets stored in the token)
export interface JwtPayload {
  sub: string;  // user ID
  username: string;
  email: string;
}

// Interface for login response
export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    username: string;
    email: string;
    name: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  // Registers a new user
  async signup(createUserDto: CreateUserDto): Promise<LoginResponse> {
    try {
      const user = await this.usersService.create(createUserDto);

      const payload: JwtPayload = {
        sub: (user as any)._id.toString(),
        username: user.username,
        email: user.email,
      };

      const access_token = this.jwtService.sign(payload);

      return {
        access_token,
        user: {
          id: (user as any)._id.toString(),
          username: user.username,
          email: user.email,
          name: user.name,
        },
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error('Failed to create user');
    }
  }

  // Logs in a user and returns JWT token
  async login(loginUserDto: LoginUserDto): Promise<LoginResponse> {
    const { usernameOrEmail, password } = loginUserDto;

    const user = await this.usersService.findByUsernameOrEmail(usernameOrEmail);
    if (!user) {
      throw new UnauthorizedException('Invalid email or username');
    }

    const isPasswordValid = await this.usersService.validatePassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    const payload: JwtPayload = {
      sub: (user as any)._id.toString(),
      username: user.username,
      email: user.email,
    };

    const access_token = this.jwtService.sign(payload);

    // Send welcome email
    await this.mailService.sendEmail({
      to: user.email,
      subject: 'Welcome to Our Platform',
      text: `Hello ${user.name},\n\nYou just logged in. If it wasn't you, please contact change your password and contact support.\n\nBest,\nThe Team`,
    });

    return {
      access_token,
      user: {
        id: (user as any)._id.toString(),
        username: user.username,
        email: user.email,
        name: user.name,
      },
    };
  }

  // Update user password
  async updatePassword(userId: string, updatePasswordDto: UpdatePasswordDto): Promise<{ message: string }> {
    await this.usersService.updatePassword(userId, updatePasswordDto);
    return { message: 'Password updated successfully' };
  }

  async validateUser(payload: JwtPayload): Promise<User | null> {
    return this.usersService.findById(payload.sub);
  }
}
