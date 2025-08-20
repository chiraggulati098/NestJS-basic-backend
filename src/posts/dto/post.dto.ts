import { IsString, IsNotEmpty } from "class-validator";

export class CreatePostDto {
    @IsString()
    @IsNotEmpty()
    content: string;
}

export class UpdatePostDto {
    @IsString()
    @IsNotEmpty()
    content?: string;
}