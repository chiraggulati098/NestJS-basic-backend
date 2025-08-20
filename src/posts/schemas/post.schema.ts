import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Post extends Document {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    userId: Types.ObjectId;

    @Prop({ required: true, trim: true, lowercase: true })
    username: string;

    @Prop({ required: true, trim: true })
    content: string;
}

export const PostSchema = SchemaFactory.createForClass(Post);

PostSchema.index({ userId: 1 });
PostSchema.index({ username: 1 });