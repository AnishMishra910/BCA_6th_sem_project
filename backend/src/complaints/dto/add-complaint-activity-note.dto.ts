import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";


export class AddComplaintActivityNoteDto {
    @ApiProperty({
        name: "note"
    })
    @IsString()
    note: string;
}