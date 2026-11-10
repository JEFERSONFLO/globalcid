import { Module } from '@nestjs/common';
import { AppAccountModule } from './account/app.account.module';
import { AppAuthModule } from './auth/app.auth.module';
import { AppCreditModule } from './credits/app.credits.module';
import { AppDevicesModule } from './devices/app.devices.module';
import { AppLocationModule } from './location/app.location.module';
import { AppNotification } from './notifications/app.notification.module';
import { AppOauthModule } from './OAuth/app.oauth.module';
import { AppPaymentMercadoPagoModule } from './payments/app.payment.mercadopago.module';
import { AppPurchaseCreditsModule } from './payments/purchaseofcredits/app.purchase-credits.module';
import { AppRetryPaymentModule } from './payments/retry/app.retry.payment.module';
import { AppSubscriptionCreditsModule } from './payments/subscriptions-credits/app.subscription.credits.module';
import { AppUserModule } from './user/app.user.module';

// Módulos compartidos de la aplicación; las reglas de transporte se registran aparte.
const MODULES = [
  AppAuthModule,
  AppAccountModule,
  AppLocationModule,
  AppUserModule,
  AppDevicesModule,
  AppCreditModule,
  AppOauthModule,
  AppPaymentMercadoPagoModule,
  AppSubscriptionCreditsModule,
  AppPurchaseCreditsModule,
  AppRetryPaymentModule,
  AppNotification,
];

@Module({
  imports: MODULES,
  exports: MODULES,
})
export class _AppModule {}
