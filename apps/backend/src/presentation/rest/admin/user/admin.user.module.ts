import { Module } from "@nestjs/common";
import { UserAdminUseCase } from "src/aplication/use-cases/admin/user/user.admin.use-case";
import { PrismaUserAdminRepository } from "src/infrastructure/persistence/prisma/admin/user/user.admin.repository";
import { UserAdminController } from "./user.admin.controller";
import { EmailModule } from "src/infrastructure/email/email.module";
import { MailService } from "src/infrastructure/email/nodemailer-email.service";
@Module({
    imports: [EmailModule],
    controllers: [UserAdminController],
    providers: [
        MailService,
        UserAdminUseCase,
        {
            provide: PrismaUserAdminRepository,
            useFactory: (emailService: MailService) => {
                return new PrismaUserAdminRepository(emailService);
            },
            inject: [MailService],
        },
    ]
})
export class AdminUserModule { }