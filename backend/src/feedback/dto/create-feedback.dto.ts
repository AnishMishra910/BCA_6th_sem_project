import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString, Max, Min } from "class-validator";



export class CreateFeedbackDto {

    @ApiProperty({
        name: "comment",
        type: "string"
    })
    @IsString()
    @IsNotEmpty()
    comment: string

    @ApiProperty({
        name: "rating",
        type: "number"
    })
    @Min(1)
    @Max(5)
    @IsInt()
    rating: number;


}