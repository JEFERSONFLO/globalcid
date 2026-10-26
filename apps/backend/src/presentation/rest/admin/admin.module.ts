import { Module } from '@nestjs/common';
import { AdminUserModule } from './user/admin.user.module';
import { AdminRoutesModule } from './routes/admin.routes.module';
import { AdminNotificationModule } from './notificationadmin/admin.notification.module';
import { AdminMetricasModule } from './metricas/admin.metricas.module';
import { AdminDriverModule } from './driver/admin.driver.module';
import { AdminAdmModule } from './admin/admin.adm.module';
import { AdminDashboardModule } from './dashboard/admin.dashboard.module';
import { AdminCompanyModule } from './company/admin.company.module';
import { AdminSubscriptionModule } from './bussubscriptionspanel/admin.subscriptions.module';
import { AdminAuthModule } from './auth/admin.auth.module';
import { AdminAccessModule } from './access/admin.access.module';
import { AdminDevicesModule } from './devices/admin.devices.module';
import { AdminPanelBusNotificationsModule } from './panelbus-notifications/admin.panelbus-notifications.module';
import { AdminStaffManagementModule } from './staff-administrators/admin-staff-management.module';
import { AdminStaffRolesModule } from './staff-roles/admin-staff-roles.module';
import { AdminStaffSecurityModule } from './staff-security/admin-staff-security.module';

@Module({
    imports: [AdminUserModule,
        AdminRoutesModule,
        AdminNotificationModule,
        AdminMetricasModule,
        AdminDriverModule,
        AdminAdmModule,
        AdminDashboardModule,
        AdminCompanyModule,
        AdminSubscriptionModule,
        AdminAuthModule, AdminAccessModule,AdminDevicesModule, AdminPanelBusNotificationsModule,
        AdminStaffManagementModule,
        AdminStaffRolesModule, AdminStaffSecurityModule
    ],
    exports: [AdminUserModule,
        AdminRoutesModule,
        AdminNotificationModule,
        AdminMetricasModule,
        AdminDriverModule,
        AdminAdmModule,
        AdminDashboardModule,
        AdminCompanyModule,
        AdminSubscriptionModule,
        AdminAuthModule, AdminAccessModule,AdminDevicesModule, AdminPanelBusNotificationsModule,
        AdminStaffManagementModule,
        AdminStaffRolesModule, AdminStaffSecurityModule
    ],
})
export class AdminModule { }
