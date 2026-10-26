import { ApiProperty } from "@nestjs/swagger";
import { TypeNotification } from 'generated/prisma/client';
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

export class SaveNotificationDto {
    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    title!: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    body!: string;

    @ApiProperty({ enum: TypeNotification })
    @IsNotEmpty()
    @IsEnum(TypeNotification)
    type!: TypeNotification;

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    senderUserId!: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    receiverDriverId!: string;
}