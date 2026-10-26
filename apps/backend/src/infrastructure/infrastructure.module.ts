// src/infrastructure/infrastructure.module.ts
import { Module } from '@nestjs/common';
import { EmailModule } from './email/email.module';
import { MailService } from './email/nodemailer-email.service';
import { FileUploadModule } from './file-upload/file-upload.module';
import { FirebaseModule } from './firebase/firebase.module';
import { FtpModule } from './Ftp/ftp.module';
import { PersistenceModule } from './persistence/prisma/persistence.module';
import { CryptoService } from './services/Crypto/crypto.service';
@Module({
  imports: [
    PersistenceModule,
    EmailModule,
    FtpModule,
    FileUploadModule,
    FirebaseModule,
  ],
  providers: [
    MailService,
    CryptoService,
    /*  {
       provide: PrismaAccountRepository,
       useFactory: (emailService: MailService) =>
         new PrismaAccountRepository(emailService),
       inject: [MailService],
     }, */
    /* {
      provide: PrismaRecoverPasswordRepository,
      useFactory: (emailService: MailService) => {
        return new PrismaRecoverPasswordRepository(emailService);
      },
      inject: [MailService],
    }, */
    /*  {
       provide: PrismaLoginAdminRepository,
       useFactory: (jwtService: JwtService, emailService: MailService) => {
         return new PrismaLoginAdminRepository(jwtService, emailService);
       },
       inject: [JwtService, MailService],
     }, */
    /* {
      provide: PrismaAuthDashboardBusRepository,
      useFactory: (jwtService: JwtService, emailService: MailService) => {
        return new PrismaAuthDashboardBusRepository(jwtService, emailService);
      },
      inject: [JwtService, MailService],
    }, */
    /* {
      provide: PrismaCompanyPaymentGatewayRepository,
      useFactory: (crypto: CryptoService) => {
        return new PrismaCompanyPaymentGatewayRepository(crypto);
      },
      inject: [CryptoService],
    }, */
    /*  {
       provide: PrismaUsersRepository,
       useFactory: (emailservice: MailService) => {
         return new PrismaUsersRepository(emailservice);
       },
       inject: [MailService]
     }, */
  ],
  exports: [
    PersistenceModule,
    EmailModule,
    FtpModule,
    FileUploadModule,
    MailService,
    FirebaseModule,
  ],
})
export class InfrastructureModule { }
