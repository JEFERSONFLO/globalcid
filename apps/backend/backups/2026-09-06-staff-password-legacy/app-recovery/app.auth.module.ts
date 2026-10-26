import { Module } from '@nestjs/common';
import { GoogleLoginUseCase } from 'src/aplication/use-cases/app/auth/google.login.use-case';
import { LoginUseCase } from 'src/aplication/use-cases/app/auth/login.use-case';
import { LogoutUseCase } from 'src/aplication/use-cases/app/auth/logout.use-case';
import { RegisterUseCase } from 'src/aplication/use-cases/app/auth/register.use-case';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { EmailModule } from 'src/infrastructure/email/email.module';
import { PrismaCreditsRepository } from 'src/infrastructure/persistence/credits/credits.repository';
import { PrismaAccountRepository } from 'src/infrastructure/persistence/prisma/app/account/account.repository';
import { PrismaGoogleRepository } from 'src/infrastructure/persistence/prisma/app/auth/google-login.repository';

import { PrismaLogoutRepository } from 'src/infrastructure/persistence/prisma/app/auth/logout.repository';
import { PrismaScoreRepository } from 'src/infrastructure/persistence/prisma/app/score/score.repository';
import { PrismaUserRepository } from 'src/infrastructure/persistence/prisma/app/user/user.repository';
import { GoogleAuthService } from 'src/infrastructure/services/auth/google-auth.service';
import { AppAccountModule } from '../account/app.account.module';
import { LoginController } from './login.controller';
import { GoogleLoginController } from './login.google.controller';
import { LogoutController } from './logout.controller';
import { RegisterController } from './register.controller';
import { PrismaLoginRepository } from 'src/infrastructure/persistence/prisma/app/auth/login.repository';
import { RecoverPasswordController } from './recover-password.controller';
import { RecoverPasswordUseCase } from 'src/aplication/use-cases/admin/auth/recoverPassword.use-case';
import { PrismaRecoverPasswordRepository } from 'src/infrastructure/persistence/prisma/admin/auth/recover-password.repository';

@Module({
    imports: [
        AppAccountModule,
        EmailModule, JwtConfigModule
    ],
    controllers: [
        LoginController,
        GoogleLoginController,
        LogoutController,
        RegisterController,
        RecoverPasswordController,
    ],
    providers: [
        LoginUseCase,
        GoogleLoginUseCase,
        LogoutUseCase,
        RegisterUseCase,
        PrismaLoginRepository,
        PrismaGoogleRepository,
        GoogleAuthService,
        PrismaLogoutRepository,
        PrismaUserRepository,
        PrismaScoreRepository,
        PrismaCreditsRepository,
        PrismaAccountRepository,
        RecoverPasswordUseCase,
        PrismaRecoverPasswordRepository,
    ],
    exports: [
        RegisterUseCase,
    ],
})
export class AppAuthModule { }
