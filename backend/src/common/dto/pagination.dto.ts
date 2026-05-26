import { IsOptional, IsInt, Min, Max, IsString, MaxLength } from "class-validator";
import { Type, Transform } from "class-transformer";
import { type OrderByType } from "@/src/types";



export class PaginationDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10;

    @IsOptional()

    order_by: OrderByType = "asc"

    @IsOptional()
    @IsString()
    @MaxLength(200)
    @Transform(({ value }) => {
        if (value === undefined || value === null) return undefined;
        const s = String(value).trim();
        return s.length === 0 ? undefined : s;
    })
    search?: string;
}