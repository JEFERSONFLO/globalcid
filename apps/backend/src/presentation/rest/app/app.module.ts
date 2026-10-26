import { Module } from "@nestjs/common";
import { AppAccountModule } from "./account/app.account.module";
import { AppAuthModule } from "./auth/app.auth.module";
import { AppDriverModule } from "./driver/app.driver.module";
import { AppVehicleModule } from "./vehicle/app.vehicle.module";
import { AppLocationModule } from "./location/app.location.module";
import { AppUserModule } from "./user/app.user.module";
import { AppScoreModule } from "./score/app.score.module";
import { AppDevicesModule } from "./devices/app.devices.module";
import { AppCreditModule } from "./credits/app.credits.module";
import { AppChatModule } from "./chat/app.chat.module";
import { AppReservationModule } from "./reservations/app.reservation.module";
import { AppTripModule } from "./trip/app.trip.module";
import { AppOauthModule } from "./OAuth/app.oauth.module";
import { AppPaymentMercadoPagoModule } from "./payments/app.payment.mercadopago.module";
import { AppPurchaseCreditsModule } from "./payments/purchaseofcredits/app.purchase-credits.module";
import { AppSubscriptionCreditsModule } from "./payments/subscriptions-credits/app.subscription.credits.module";
import { AppRetryPaymentModule } from "./payments/retry/app.retry.payment.module";
import { AppNotification } from "./notifications/app.notification.module";
import { AppRouteModule } from "./routes/app.route.module";

const MODULES = [AppAuthModule, AppAccountModule, AppDriverModule, AppVehicleModule, AppLocationModule, AppUserModule, AppScoreModule, AppDevicesModule, AppCreditModule, AppChatModule, AppReservationModule, AppTripModule,AppOauthModule,AppPaymentMercadoPagoModule,AppSubscriptionCreditsModule,AppPurchaseCreditsModule,AppRetryPaymentModule,AppNotification,AppRouteModule]
@Module({
    imports: [...MODULES],
    exports: [...MODULES,]
})
export class _AppModule { }