import { IsString, IsNotEmpty, IsEnum, IsOptional, IsUrl, IsArray, ArrayMaxSize, IsNumber } from 'class-validator';
import { Status, Priority } from '@prisma/client'; // Import your enums
import { ApiProperty } from '@nestjs/swagger';

export class CreateComplaintDto {

    @ApiProperty({
        name: "category"
    })
    @IsNumber()
    @IsNotEmpty()
    category_id: number;

    @ApiProperty({
        name: "description"
    })
    @IsString()
    @IsNotEmpty()
    description: string;


    @ApiProperty({
        name: "location"
    })
    @IsString()
    @IsNotEmpty()
    location: string;


    @ApiProperty({
        name: "images",
        type: "array",
        example: ["string", "string"]
    })
    @IsOptional()
    @IsArray()
    @ArrayMaxSize(5, { message: "You cannot upload more than 5 images" })
    @IsString({ each: true })
    @IsUrl({}, { each: true }) // Ensures the image string is a valid URL format
    images?: string[];


    @ApiProperty({
        name: "priority",
        enum: Priority
    })
    @IsEnum(Priority)
    @IsOptional() // Optional because @default(MEDIUM) is set in Prisma
    priority?: Priority;
}