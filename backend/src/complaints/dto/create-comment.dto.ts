


import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCommentDto {

    @ApiProperty({
        name: "comment"
    })
    @IsString()
    @IsNotEmpty()
    comment: string
}