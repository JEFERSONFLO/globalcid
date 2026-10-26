import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID } from "class-validator"
import { DocumentTypeClient } from "generated/prisma/client"

export class ClientDTO {
    @ApiProperty({
        description: "Tipo de documento de identidad del cliente",
        enum: DocumentTypeClient,
        example: DocumentTypeClient.DNI,
    })
    @IsEnum(DocumentTypeClient)
    documentType!: DocumentTypeClient

    @ApiProperty({
        description: "Número del documento de identidad",
        example: "12345678",
    })
    @IsString()
    documentNumber!: string

    @ApiProperty({
        description: "Nombres del cliente",
        example: "Juan Carlos",
    })
    @IsString()
    firstName!: string

    @ApiProperty({
        description: "Apellidos del cliente",
        example: "Pérez Gómez",
    })
    @IsString()
    lastName!: string

    @ApiProperty({
        description: "Correo electrónico del cliente",
        example: "juan.perez@email.com",
        required: false,
    })
    @IsEmail()
    email!: string

    @ApiProperty({
        description: "Número de teléfono del cliente",
        example: "+51 987654321",
        required: false,
    })
    @IsOptional()
    @IsString()
    phone?: string

    @ApiProperty({
        description: "ID de la caja/cajero que registró al cliente",
        example: "550e8400-e29b-41d4-a716-446655440000",
    })
    @IsUUID()
    registeredByCashRegisterId!: string

    @ApiProperty({
        description: "Dirección del cliente",
        example: "AV. 123",
        required: false
    })
    @IsString()
    address!:string
}
