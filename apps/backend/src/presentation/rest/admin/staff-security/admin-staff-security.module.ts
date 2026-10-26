import { Module } from '@nestjs/common';
import { StaffSecurityUseCase } from 'src/aplication/use-cases/admin/staff-security/staff-security.use-case';
import { PrismaStaffSecurityRepository } from 'src/infrastructure/persistence/prisma/admin/staff-security/prisma-staff-security.repository';
import { StaffSecurityController } from './staff-security.controller';
@Module({ controllers: [StaffSecurityController], providers: [StaffSecurityUseCase, PrismaStaffSecurityRepository] })
export class AdminStaffSecurityModule {}
