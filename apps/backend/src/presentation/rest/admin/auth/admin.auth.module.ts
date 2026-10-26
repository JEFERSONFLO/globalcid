import { Module } from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { CheckUseCase } from 'src/aplication/use-cases/admin/auth/check.use-case';
import { PrismaCheckRepository } from 'src/infrastructure/persistence/prisma/admin/auth/check/check.repository';
import { LoginAdminController } from './auth.admin.controller';
import { AdminPasswordRecoveryController } from './admin-password-recovery.controller';
import { LoginAdminUseCase } from 'src/aplication/use-cases/admin/auth/login.admin.use-case';
import { PrismaLoginAdminRepository } from 'src/infrastructure/persistence/prisma/admin/auth/login-admin.repository';
import { AdminPasswordRecoveryRepository } from 'src/infrastructure/persistence/prisma/admin/auth/admin-password-recovery.repository';
import { AdminPasswordRecoveryUseCase } from 'src/aplication/use-cases/admin/auth/admin-password-recovery.use-case';

import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { EmailModule } from 'src/infrastructure/email/email.module';

@Module({
    imports: [JwtConfigModule, EmailModule],
    controllers: [LoginAdminController, AdminPasswordRecoveryController],
    providers: [
        CheckUseCase,
        LoginAdminUseCase,
        AdminPasswordRecoveryUseCase,
        PrismaCheckRepository,
        AdminPasswordRecoveryRepository,
        {
            provide: PrismaLoginAdminRepository,
            useFactory: (jwtService: JwtService, emailService: MailService) => {
                return new PrismaLoginAdminRepository(jwtService, emailService);
            },
            inject: [JwtService, MailService],
        },
    ],
})
export class AdminAuthModule { }
