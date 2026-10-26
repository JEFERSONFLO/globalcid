import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class MessageDto {
    @ApiProperty({
        description: 'ID de la conversación a la que pertenece el mensaje',
        example: 'abc123',
    })
    @IsString()
    @IsNotEmpty()
    chatId!: string;

    @ApiProperty({
        description: 'Contenido del mensaje',
        example: 'Hola, ¿cómo estás?',
    })
    @IsString()
    @IsNotEmpty()
    content!: string;

}
