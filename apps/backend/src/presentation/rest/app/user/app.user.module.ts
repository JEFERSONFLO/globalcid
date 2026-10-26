import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserUseCase } from "src/aplication/use-cases/app/user/user.use-case";
import { SftpService } from "src/infrastructure/Ftp/ftp.service";
import { FileUploadService } from "src/infrastructure/file-upload/fileUploadService";
import { PrismaUserRepository } from "src/infrastructure/persistence/prisma/app/user/user.repository";

@Module({
    controllers: [UserController],
    providers: [UserUseCase, SftpService, FileUploadService, PrismaUserRepository]
})
export class AppUserModule { }