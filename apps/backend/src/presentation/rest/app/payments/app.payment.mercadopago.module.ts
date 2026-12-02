import { Module } from '@nestjs/common';
import { PaymentsIndependentController } from './payments.independent.controller';
import { PaymentsIndependentUseCase } from 'src/aplication/use-cases/app/Payments/Payment.Independent.use-case';
import { PrismaPaymentIndependentRepository } from 'src/infrastructure/persistence/prisma/app/payments/payment.independent.repository';
import { PrismaMercadoPagoRepository } from 'src/infrastructure/persistence/prisma/app/payments/mercadoPago.repository';
import { ConfigModule } from '@nestjs/config';
import { PanelBusIndependentModule } from '../../panelbus/companytenant/independent/panel-bus.independent.module';
import { PaymentsCreditsController } from './payments.credits.controller';
import { PaymentCreditsUseCase } from 'src/aplication/use-cases/app/Payments/Payment.Credits.use-case';
import { PrismaPaymentscreditsRepository } from 'src/infrastructure/persistence/prisma/app/payments/paymentscredits.repository';
import { MercadoPagoController } from './mercado.pago.controller';
import { MecadoPagoUseCase } from 'src/aplication/use-cases/app/Payments/MecadoPago.use-case';
import { IndependentReservationExpirationService } from 'src/aplication/use-cases/app/Payments/independent-reservation-expiration.service';

@Module({
  imports: [ConfigModule, PanelBusIndependentModule],
  controllers: [PaymentsIndependentController, PaymentsCreditsController, MercadoPagoController],
  providers: [
    PaymentsIndependentUseCase,
    IndependentReservationExpirationService,
    PrismaPaymentIndependentRepository,
    PrismaMercadoPagoRepository,
    PaymentCreditsUseCase,
    PrismaPaymentscreditsRepository,
    MecadoPagoUseCase,
  ],
  exports: [AppPaymentMercadoPagoModule, PrismaMercadoPagoRepository],
})
export class AppPaymentMercadoPagoModule {}
