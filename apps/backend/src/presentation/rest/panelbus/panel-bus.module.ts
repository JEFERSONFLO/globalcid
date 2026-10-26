import { Module } from '@nestjs/common';
import { PanelBusSubscriptionCompanyModule } from './subscription/pabel-bus.subscription-company.module';
import { PanelBusPostModule } from './post/pabel-bus.post.module';
import { PanelBusProvisorModule } from './facturadorprovisor/pabel-bus.provisor.module';
import { PanelBusNotificationsModule } from './notificationsCompanyTenant/pabel-bus.notifications.module';
import { PanelBusLayoutModule } from './layout/pabel-bus.layout.module';
import { PanelBusFacturacionModule } from './facturacion/pabel-bus.facturacion.module';
import { PanelBusGateWayModule } from './companypaymentgateway/pabel-bus.gateway.module';
import { PanelBusClientModule } from './client/pabel-bus.client.module';
import { PanelBusAuthModule } from './auth/pabel-bus.auth.module';
import { PanelBusUserModule } from './users/panel-bus.user.module';
import { PanelBusCashModule } from './cashregister/cash/panel-bus.module';
import { PanelBusCashShiftModule } from './cashregister/shift/cash-shift.module';
import { PanelBusAssignmentModule } from './cashregister/assignment/panel-bus.assignment.module';
import { PanelBusNubefactModule } from './nubefact/panel-bus.nobefact.module';
import { PanelBusIndependentModule } from './companytenant/independent/panel-bus.independent.module';
import { PanelBusCompanyTenantModule } from './companytenant/panel-bus.company-tenant.module';
import { PanelBusSubjectToModule } from './companytenant/subjectToCompany/panel-bus.subjectTo.module';
import { PanelBusAccessModule } from './access/panel-bus.module';
import { PanelBusDriverModule } from './drivers/panel-bus.drivers.module';
import { PanelBusTerminalModule } from './terminal/panel-bus.terminal.module';
import { PanelBusBusesModule } from './buses/panel-bus.bueses.module';
import { PanelBusReservationModule } from './reservation/panel-bus.reservation.module';
import { PanelBusCompanyModule } from './company/panel-bus.company.module';
import { PanelBusDevicesModule } from './devices/panel-bus.devices.module';

@Module({
  imports: [
    PanelBusSubscriptionCompanyModule,
    PanelBusPostModule,
    PanelBusProvisorModule,
    PanelBusNotificationsModule,
    PanelBusLayoutModule,
    PanelBusFacturacionModule,
    PanelBusGateWayModule,
    PanelBusClientModule,
    PanelBusAuthModule,
    PanelBusUserModule,
    PanelBusCashModule,
        PanelBusCashShiftModule,
    PanelBusAssignmentModule,
    PanelBusNubefactModule,
    PanelBusIndependentModule,
    PanelBusCompanyTenantModule,
    PanelBusSubjectToModule,
    PanelBusAccessModule,
    PanelBusDriverModule,
    PanelBusTerminalModule,
    PanelBusBusesModule,
    PanelBusReservationModule,
    PanelBusCompanyModule,
    PanelBusDevicesModule,
  ],
  providers: [
    PanelBusSubscriptionCompanyModule,
    PanelBusPostModule,
    PanelBusProvisorModule,
    PanelBusNotificationsModule,
    PanelBusLayoutModule,
    PanelBusFacturacionModule,
    PanelBusGateWayModule,
    PanelBusClientModule,
    PanelBusAuthModule,
    PanelBusUserModule,
    PanelBusCashModule,
    PanelBusAssignmentModule,
    PanelBusNubefactModule,
    PanelBusIndependentModule,
    PanelBusCompanyTenantModule,
    PanelBusSubjectToModule,
    PanelBusAccessModule,
    PanelBusDriverModule,
    PanelBusTerminalModule,
    PanelBusBusesModule,
    PanelBusReservationModule,
    PanelBusCompanyModule,
    PanelBusDevicesModule,
  ],
})
export class PanelBusModule { }
