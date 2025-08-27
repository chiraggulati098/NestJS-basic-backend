import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from "class-validator";
import { Transform } from "class-transformer";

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

export class FeedQueryDto {
    @IsOptional()
    @Transform(({ value }) => parseInt(value))
    @IsNumber()
    @Min(1, { message: 'Page must be at least 1' })
    page?: number = 1;
}