
import { IsNotEmpty, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";


export class RefreshTokenDto {

    @ApiProperty({
        name: "refresh_token",
    })
    @IsString()
    @IsNotEmpty()
    refresh_token: string;

}