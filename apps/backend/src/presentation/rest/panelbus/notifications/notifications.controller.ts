/* import {
    Controller,
    Get,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FleetNotificationsUseCase } from 'src/aplication/use-cases/panelbus/notifications/fleet-notifications.use-case';

@ApiTags('Panel - Bus - Notifications')
@Controller('fleet/notifications')
export class FleetNotificationsController {
    constructor(private readonly notificationsUseCase: FleetNotificationsUseCase) { }

    @Get()
    async findAll() {
        return 'Notifications'
    }
} */