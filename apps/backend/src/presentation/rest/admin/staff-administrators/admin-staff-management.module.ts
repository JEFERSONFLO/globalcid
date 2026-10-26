import { Module } from '@nestjs/common';
import { StaffAdministratorsUseCase } from 'src/aplication/use-cases/admin/staff-administrators/staff-administrators.use-case';
import { PrismaStaffAdministratorsRepository } from 'src/infrastructure/persistence/prisma/admin/staff-administrators/prisma-staff-administrators.repository';
import { StaffAdministratorsController } from './staff-administrators.controller';

@Module({
  controllers: [StaffAdministratorsController],
  providers: [
    StaffAdministratorsUseCase,
    PrismaStaffAdministratorsRepository,
  ],
})
export class AdminStaffManagementModule {}
