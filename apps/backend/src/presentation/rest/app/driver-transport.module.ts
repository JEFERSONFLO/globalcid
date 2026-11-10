import { Module } from '@nestjs/common';
import { AppChatModule } from './chat/app.chat.module';
import { AppDriverModule } from './driver/app.driver.module';
import { AppReservationModule } from './reservations/app.reservation.module';
import { AppRouteModule } from './routes/app.route.module';
import { AppScoreModule } from './score/app.score.module';
import { AppTripModule } from './trip/app.trip.module';
import { AppVehicleModule } from './vehicle/app.vehicle.module';

// Se reutilizan los módulos existentes sin cambiar rutas ni servicios.
const DRIVER_MODULES = [
  AppDriverModule,
  AppVehicleModule,
  AppScoreModule,
  AppChatModule,
  AppReservationModule,
  AppTripModule,
  AppRouteModule,
];

@Module({
  imports: DRIVER_MODULES,
  exports: DRIVER_MODULES,
})
export class DriverTransportModule {}
