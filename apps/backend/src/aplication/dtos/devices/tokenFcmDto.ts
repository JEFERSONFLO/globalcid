import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

export class TokenFcmDto {
    @ApiProperty({ description: 'Token FCM del dispositivo' })
    @IsOptional()
    fcmToken!: string;
    @ApiProperty({ description: 'platform del dispositivo' })
    @IsOptional()
    platform!: string;
    @ApiProperty({ description: 'deviceBrand del dispositivo' })
    @IsOptional()
    deviceBrand!: string;
    @ApiProperty({ description: 'deviceModel del dispositivo' })
    @IsOptional()
    deviceModel!: string;
}

export class TokenFcmDtoWeb {
    @ApiProperty({ description: 'Token FCM del dispositivo' })
    @IsOptional()
    fcmToken!: string;
}