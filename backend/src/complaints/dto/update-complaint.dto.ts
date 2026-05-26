import { PartialType } from '@nestjs/mapped-types';
import { CreateComplaintDto } from './create-complaint.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { Status } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateComplaintDto extends PartialType(CreateComplaintDto) {

    @ApiProperty({
        name: "status",
        enum: Status
    })
    @IsOptional()
    @IsEnum(Status)
    status?: Status;
}