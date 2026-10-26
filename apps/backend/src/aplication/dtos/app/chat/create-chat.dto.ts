// src/application/dto/chat/create-chat.dto.ts
import { IsUUID, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateChatDto {
    @ApiProperty({
        description: 'ID de la reservación con la que se creará el chat',
        example: 'b0d2fcd7-6c39-4adf-bd5c-1c32efb6f49d',
    })
    @IsUUID()
    @IsNotEmpty()
    reservationId!: string;
}
