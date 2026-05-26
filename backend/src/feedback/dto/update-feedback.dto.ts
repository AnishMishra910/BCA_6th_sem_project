

import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator";



export class UpdateFeedbackDto {

    @ApiProperty({
        name: "comment",
        type: "string"
    })
    @IsString()
    @IsOptional()
    @IsNotEmpty()
    comment: string

    @ApiProperty({
        name: "rating",
        type: "number"
    })
    @IsOptional()
    @Min(1)
    @Max(5)
    @IsInt()
    rating: number;


}