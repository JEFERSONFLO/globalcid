import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BusSubscriptionsPanelUseCase } from 'src/aplication/use-cases/admin/bussubscriptionspanel/BusSubscriptionsPanel.use-case';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { EmailModule } from 'src/infrastructure/email/email.module';
import { FirebaseModule } from 'src/infrastructure/firebase/firebase.module';
import { PrismaBusSubscriptionsPanelRepository } from 'src/infrastructure/persistence/prisma/BusSubscriptionsPanel/BusSubscriptionsPanel.repository';
import { BusSubscriptionsPanelController } from './bus.subscriptions.panel.controller';

@Module({
  imports: [
    EmailModule,
    FirebaseModule,
    ConfigModule,
    JwtConfigModule
  ],
  controllers: [BusSubscriptionsPanelController],
  providers: [
    BusSubscriptionsPanelUseCase,
    PrismaBusSubscriptionsPanelRepository,
  ],
  exports: [PrismaBusSubscriptionsPanelRepository],
})
export class AdminSubscriptionModule { }