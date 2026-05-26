
import { IsEmail, IsEnum, IsString, MinLength } from "class-validator";
import { Role } from "@prisma/client";
import { ApiProperty } from "@nestjs/swagger";


export class LoginUserDto {

    @ApiProperty({
        name: "email",
    })
    @IsString()
    @IsEmail()
    email: string;


    @ApiProperty({
        name: "password",
    })
    @IsString()
    @MinLength(8)
    password: string;
}