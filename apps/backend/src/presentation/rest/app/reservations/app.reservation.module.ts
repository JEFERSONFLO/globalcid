import { Module } from '@nestjs/common';
import { ReservationsUseCase } from 'src/aplication/use-cases/app/reservations/reservations.use-case';
import { FirebaseModule } from 'src/infrastructure/firebase/firebase.module';
import { PrismaNotificationRepository } from 'src/infrastructure/persistence/prisma/app/notification/notification.repository';
import { PrismaReservationActionRepository } from 'src/infrastructure/persistence/prisma/app/reservations/reservationAction.repository';
import { PrismaReservationsRepository } from 'src/infrastructure/persistence/prisma/app/reservations/reservations.repository';
import { PrismaValidacionesReservationRepository } from 'src/infrastructure/persistence/prisma/app/reservations/validaciones-reservation.repository';
import { PresenceModule } from 'src/presentation/websocket/presence/presence.module';
import { AppChatModule } from '../chat/app.chat.module';
import { ReservationsController } from './reservations.controller';
import { ReservationExpirationService } from 'src/aplication/use-cases/app/reservations/reservation-expiration.service';
@Module({
    imports: [AppChatModule, FirebaseModule, PresenceModule],
    controllers: [ReservationsController],
    providers: [
        ReservationsUseCase,
        ReservationExpirationService,
        PrismaReservationsRepository,
        PrismaNotificationRepository,
        PrismaValidacionesReservationRepository,
        PrismaReservationActionRepository,
    ],
})
export class AppReservationModule { }
