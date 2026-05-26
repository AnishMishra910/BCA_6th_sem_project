
import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty } from "class-validator";


export class UpdateAssignmentDto {

    @ApiProperty({
        name: "complaint_id",
        description: "Complaint id to be assigned."
    })
    @IsInt()
    @IsNotEmpty()
    complaint_id: number;

    @ApiProperty({
        name: "staff_id",
        description: "Staff id to assign the complaint."
    })
    @IsInt()
    @IsNotEmpty()
    staff_id: number;
}
