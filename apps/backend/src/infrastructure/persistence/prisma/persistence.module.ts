// src/infrastructure/persistence/persistence.module.ts
import { Module } from '@nestjs/common';
import { FileUploadModule } from 'src/infrastructure/file-upload/file-upload.module';
import { FirebaseModule } from 'src/infrastructure/firebase/firebase.module';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
import { JwtStrategy } from '../../auth/strategy/jwt.strategy';
import { PrismaDashboardAdminRepository } from './admin/dashboard/dashboard.admin.repository';



import { HttpModule } from '@nestjs/axios';
import { PrismaMetricasAdminRepository } from './admin/Metricas/Metricas.admin.repository';

import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { PrismaSunatrepository } from './sunat/sunat.repository';
@Module({
  imports: [
    FirebaseModule,
    FileUploadModule,
    HttpModule,
    JwtConfigModule,
    /* JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        return {
          secret,
          signOptions: {
            expiresIn: parseInt(
              configService.getOrThrow<string>(
                'ACCESS_TOKEN_VALIDITY_DURATION_IN_SEC',
              ),
            ),
          },
        };
      },
      inject: [ConfigService],
    }), */
  ],
  providers: [
    PresenceService,
    /*     {
          provide: LOGIN_REPOSITORY,
          useExisting: PrismaLoginRepository,
        }, */

    /*  {
       provide: USER_REPOSITORY,
       useExisting: PrismaUserRepository,
     }, */
    JwtStrategy,
    PrismaDashboardAdminRepository,
    PrismaMetricasAdminRepository,
    PrismaSunatrepository,
  ],
  exports: [
    PresenceService,
    /*     USER_REPOSITORY,
        LOGIN_REPOSITORY, */
    JwtConfigModule,
    PrismaDashboardAdminRepository,
    PrismaMetricasAdminRepository,
    PrismaSunatrepository,
  ],
})
export class PersistenceModule { }
