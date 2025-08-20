import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User } from './schemas/user.schema';
import { CreateUserDto, UpdatePasswordDto } from './dto/user.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private mailService: MailService,
  ) {}

  // Creates a new user in the DB
  async create(createUserDto: CreateUserDto): Promise<User> {
    const { username, email, name, password } = createUserDto;

    // Check if user already exists by username
    const existingUsername = await this.userModel.findOne({ username });

    // Check if user already exists by email
    const existingUseremail = await this.userModel.findOne({ email });

    if (existingUsername && existingUseremail) {
      throw new ConflictException(
        'User with this email and username already exists',
      );
    }

    if (existingUseremail) {
      throw new ConflictException(
        'User with this email already exists',
      );
    }

    if (existingUsername) {
      throw new ConflictException(
        'User with this username already exists',
      );
    }

    // Hash the password before storing 
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new user doc
    const newUser = new this.userModel({
      username,
      email,
      name,
      password: hashedPassword,
    });

    // Save to DB
    const savedUser = await newUser.save();

    // Send welcome email
    await this.mailService.sendEmail({
      to: email,
      subject: 'Welcome to Our Platform',
      text: `Hello ${name},\n\nWelcome to our Platform! We're glad to have you on board.\n\nBest,\nThe Team`,
    });

    // Return user without password field
    const { password: _, ...userWithoutPassword } = savedUser.toObject();
    return userWithoutPassword as any;
  }

  // Find user by username or email (for login)
  async findByUsernameOrEmail(usernameOrEmail: string): Promise<User | null> {
    return this.userModel.findOne({
      $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }],
    });
  }

  // Find and get user details from userID
  async findById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).select('-password');
    return user;
  }

  // Validate password (returns True/False)
  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  // Update password function
  async updatePassword(userId: string, updatePasswordDto: UpdatePasswordDto): Promise<User> {
    const { currentPassword, newPassword } = updatePasswordDto;

    // Find user with password for validation
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate current password
    const isCurrentPasswordValid = await this.validatePassword(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new ConflictException('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password in database
    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { password: hashedNewPassword },
      { new: true },
    ).select('-password');

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    return updatedUser;
  }

  // Get all users (protected)
  async findAll(): Promise<User[]> {
    return this.userModel.find().select('-password');
  }
}
