import { IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class SendMessageDto {

    @IsString({ message: 'chatId debe ser un string' })
    @IsNotEmpty({ message: 'chatId es requerido' })
    @Matches(/^[a-zA-Z0-9\-]+$/, {
        message: 'chatId inválido',
    })
    chatId!: string;

    @IsString({ message: 'message debe ser un string' })
    @IsNotEmpty({ message: 'El mensaje no puede estar vacío' })
    @MaxLength(1000, {
        message: 'El mensaje no puede exceder 1000 caracteres',
    })
    @Transform(({ value }) => value?.trim())
    message!: string;
}