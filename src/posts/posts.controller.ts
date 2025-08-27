import { Controller, Get, Post, Put, Delete, Body, UseGuards, Request, Param, Query } from '@nestjs/common';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreatePostDto, UpdatePostDto, FeedQueryDto } from './dto/post.dto';

@Controller('posts')
@UseGuards(JwtAuthGuard) 
export class PostsController {
  constructor(private postsService: PostsService) {}

  // Create post - POST /posts/create
  @Post('create')
  async create(@Request() req: any, @Body() createPostDto: CreatePostDto) {
    const userId = req.user._id || req.user.id;
    const username = req.user.username; 
    return this.postsService.create(userId, username, createPostDto);
  }

  // Get feed with pagination - GET /posts/feed?page=1
  @Get('feed')
  async getFeed(@Query() query: FeedQueryDto) {
    const page = query.page || 1;
    return this.postsService.getAllPostsPaginated(page);
  }

  // Get all posts by username - GET /posts/:username
  @Get('/:username')
  async findPostsByUsername(@Param('username') username: string) {
    return this.postsService.findByUsername(username);
  }

  // Get specific post by ID - GET /posts/id/:id
  @Get('id/:id')
  async findById(@Request() req: any, @Param('id') id: string) {
    const userId = req.user._id || req.user.id;
    return this.postsService.findById(id);
  }

  // Update post - PUT /posts/update/:id
  @Put('update/:id')
  async update(@Request() req: any, @Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    const userId = req.user._id || req.user.id;
    return this.postsService.update(id, userId, updatePostDto);
  }

  // Delete post - DELETE /posts/delete/:id
  @Delete('delete/:id')
  async delete(@Request() req: any, @Param('id') id: string) {
    const userId = req.user._id || req.user.id;
    return this.postsService.delete(id, userId);
  }
}