import { HttpModule } from '@nestjs/axios';
import { forwardRef, Module } from '@nestjs/common';
import { FleetNotificationsUseCase } from 'src/aplication/use-cases/panelbus/notifications/fleet-notifications.use-case';
import { DashboardAdminUseCase } from 'src/aplication/use-cases/admin/dashboard/dashboard.admin.use-case';

import { InfrastructureModule } from 'src/infrastructure/infrastructure.module';
import { PayrollService } from 'src/infrastructure/services/payroll/payroll.service';
import { PresenceModule } from '../websocket/presence/presence.module';


import { PayrollController } from './drivers/payroll/payroll.controller';


@Module({
  imports: [InfrastructureModule, forwardRef(() => PresenceModule), HttpModule],
  controllers: [
    PayrollController,
  ],
  providers: [
    
    DashboardAdminUseCase,
    PayrollService,
    FleetNotificationsUseCase,
  ],
  exports: [
    
    DashboardAdminUseCase,
    FleetNotificationsUseCase,
  ],
})
export class AuthModule { }
