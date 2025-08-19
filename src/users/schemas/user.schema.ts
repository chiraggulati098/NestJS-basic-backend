import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class User extends Document {
  @Prop({ 
    required: true, 
    unique: true, 
    trim: true,
    lowercase: true 
  })
  username: string;

  @Prop({ 
    required: true, 
    unique: true, 
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  })
  email: string;

  @Prop({ 
    required: true, 
    trim: true 
  })
  name: string;

  @Prop({ 
    required: true,
    minlength: 8 
  })
  password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });