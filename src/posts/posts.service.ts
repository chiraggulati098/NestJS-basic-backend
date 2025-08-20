import { Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';
import { Post } from './schemas/post.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class PostsService {
  constructor(
      @InjectModel(Post.name) private postModel: Model<Post>,
  ) {}

  // Create post
  async create(userId: string, username: string, createPostDto: CreatePostDto): Promise<Post> {
    const newPost = new this.postModel({
      userId,
      username,
      ...createPostDto,
    });
    return newPost.save();
  }

  // Find all posts by user
  async findByUser(userId: string): Promise<Post[]> {
    return this.postModel.find({ userId }).sort({ createdAt: -1 });
  }

  // Find all posts by username 
  async findByUsername(username: string): Promise<Post[]> {
    return this.postModel.find({ username: username }).sort({ createdAt: -1 });
  }

  // Find post by postId
  async findById(postId: string): Promise<Post | null> {
    return this.postModel.findById(postId);
  }

  // Update post
  async update(postId: string, userId: string, updatePostDto: UpdatePostDto): Promise<Post> {
    const { content } = updatePostDto;
    const post = await this.postModel.findOne({ _id: postId, userId });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (content !== undefined) post.content = content;

    return post.save();
  }

  // Delete post
  async delete(postId: string, userId: string): Promise<Post> {
    const post = await this.postModel.findOneAndDelete({ _id: postId, userId });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }
}
