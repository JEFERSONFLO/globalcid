import { Module } from '@nestjs/common';
import { DriverUseCase } from 'src/aplication/use-cases/app/driver/driver/driver.use-case';
import { RegisterDriverUseCase } from 'src/aplication/use-cases/app/driver/driver/register-driver.use-case';
import { RegisterDriverAccountUseCase } from 'src/aplication/use-cases/app/auth/register-driver-account.use-case';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { FirebaseModule } from 'src/infrastructure/firebase/firebase.module';
import { SftpService } from 'src/infrastructure/Ftp/ftp.service';
import { PrismaCreditsRepository } from 'src/infrastructure/persistence/credits/credits.repository';
import { PrismaDriverRepository } from 'src/infrastructure/persistence/prisma/app/driver/driver.repository';
import { PrismaDrivertripsRepository } from 'src/infrastructure/persistence/prisma/app/driver/drivertrips.repository';
import { PrismaRegisterDriverAccountRepository } from 'src/infrastructure/persistence/prisma/app/driver/register-driver-account.repository';
import { PrismaRegisterDriverRepository } from 'src/infrastructure/persistence/prisma/app/driver/register-driver.repository';
import { PrismaNotificationAdminRepository } from 'src/infrastructure/persistence/prisma/admin/notification-admin/notificationAdmin.repository';
import { PrismaScoreRepository } from 'src/infrastructure/persistence/prisma/app/score/score.repository';
import { PrismaUserRepository } from 'src/infrastructure/persistence/prisma/app/user/user.repository';
import { AppAuthModule } from '../auth/app.auth.module';
import { DriverController } from './driver.controller';
import { RegisterDriverAccountController } from './register-driver-account.controller';
import { RegisterDriverController } from './register-driver.controller';


@Module({
  imports: [FirebaseModule, AppAuthModule],
  controllers: [
    RegisterDriverController,
    RegisterDriverAccountController,
    DriverController,
  ],
  providers: [
    DriverUseCase,
    RegisterDriverAccountUseCase,
    FileUploadService,
    RegisterDriverUseCase,
    PrismaDriverRepository,
    PrismaDrivertripsRepository,
    PrismaRegisterDriverAccountRepository,
    SftpService,
    PrismaUserRepository,
    PrismaScoreRepository,
    PrismaCreditsRepository,
    PrismaRegisterDriverRepository,
    PrismaNotificationAdminRepository,
  ],
})
export class AppDriverModule {}