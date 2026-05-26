import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

export enum Range {
    SevenDays = '7d',
    ThirtyDays = '30d',
    NinetyDays = '90d',
}

export class TrendsParams {
    @ApiProperty({
        name: 'range',
        enum: Range,
        default: Range.SevenDays,
        description: 'Time range (defaults to 7 days)',
    })
    @IsOptional()
    @IsEnum(Range)
    range: Range = Range.SevenDays;
}