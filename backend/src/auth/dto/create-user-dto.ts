import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Role } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {

    @ApiProperty({
        name: "name"
    })
    @IsString()
    @IsNotEmpty()
    name: string;


    @ApiProperty({
        name: "email"
    })
    @IsEmail()
    email: string;


    @ApiProperty({
        name: "password",
        minLength: 8
    })
    @IsString()
    @MinLength(8)
    password: string;


    @ApiProperty({
        name: "role",
        enum: Role
    })
    @IsEnum(Role)
    role: Role;
}