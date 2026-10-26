import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class ChatmessagesDto {
    @ApiProperty({
        description: 'ID de la conversación a la que pertenece el mensaje',
        example: 'abc123',
    })
    @IsString()
    @IsNotEmpty()
    conversationId!: string;


}
