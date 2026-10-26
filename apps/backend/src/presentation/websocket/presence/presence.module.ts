import { Module } from '@nestjs/common';
import { JwtConfigModule } from 'src/infrastructure/auth/jwt-config.module';
import { InfrastructureModule } from 'src/infrastructure/infrastructure.module';
import { PresenceService } from 'src/infrastructure/services/socket/presence.service';
import { AppVehicleModule } from 'src/presentation/rest/app/vehicle/app.vehicle.module';
import { PresenceGateway } from './presence.gateway';

@Module({
  imports: [InfrastructureModule, AppVehicleModule, JwtConfigModule],
  providers: [PresenceGateway, PresenceService,],
  exports: [PresenceGateway, PresenceService],
})
export class PresenceModule { }
