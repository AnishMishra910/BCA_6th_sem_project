import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";


export class UpdateCommentDto {

    @ApiProperty({
        name: "comment"
    })
    @IsString()
    @IsNotEmpty()
    comment: string
}