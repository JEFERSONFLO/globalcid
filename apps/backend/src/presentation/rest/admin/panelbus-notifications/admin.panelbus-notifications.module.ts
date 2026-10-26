import { Module } from '@nestjs/common';
import { PanelBusNotificationsUseCase } from 'src/aplication/use-cases/admin/panelbus-notifications/panelbus-notifications.use-case';
import { FirebaseModule } from 'src/infrastructure/firebase/firebase.module';
import { PrismaPanelBusNotificationsRepository } from 'src/infrastructure/persistence/prisma/admin/panelbus-notifications/panelbus-notifications.repository';
import { NotificationModule } from 'src/presentation/sse/sse.notification.module';
import { PanelBusNotificationsController } from './panelbus-notifications.controller';

@Module({
  imports: [NotificationModule, FirebaseModule],
  controllers: [PanelBusNotificationsController],
  providers: [
    PanelBusNotificationsUseCase,
    PrismaPanelBusNotificationsRepository,
  ],
})
export class AdminPanelBusNotificationsModule { }
