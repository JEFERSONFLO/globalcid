import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { StaffRolesUseCase } from 'src/aplication/use-cases/admin/staff-roles/staff-roles.use-case';
import { StaffRolesRepository } from 'src/domain/repositories/admin/staff-roles/staff-roles.repository';
import { PrismaStaffRolesRepository } from 'src/infrastructure/persistence/prisma/admin/staff-roles/prisma-staff-roles.repository';
import { StaffRolesController } from './staff-roles.controller';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { EmailModule } from 'src/infrastructure/email/email.module';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';

@Module({
  imports: [JwtConfigModule, EmailModule],
  controllers: [StaffRolesController],
  providers: [
    StaffRolesUseCase,
    {
      provide: StaffRolesRepository,
      useFactory: (jwtService: JwtService, mailService: MailService) =>
        new PrismaStaffRolesRepository(jwtService, mailService),
      inject: [JwtService, MailService],
    },
  ],
})
export class AdminStaffRolesModule {}
