import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreatePanelBusNotificationDto } from 'src/aplication/dtos/admin/panelbus-notifications/create-panelbus-notification.dto';
import { PanelBusNotificationsUseCase } from 'src/aplication/use-cases/admin/panelbus-notifications/panelbus-notifications.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

@ApiTags('Panel - Admin - Panel Bus Notifications')
@ApiBearerAuth()
@Controller('admin/panel-bus/notifications')
export class PanelBusNotificationsController {
  constructor(
    private readonly panelBusNotificationsUseCase: PanelBusNotificationsUseCase,
  ) { }

  @Post()
  @ApiBearerAuth('access-token')
  @ApiBody({ type: CreatePanelBusNotificationDto })
  @AdminAuthorized('manage_notifications')
  async sendToCompany(
    @CurrentAdmin() admin: any,
    @Body() data: CreatePanelBusNotificationDto,
  ) {
    return this.panelBusNotificationsUseCase.sendToCompany(admin.id, data);
  }
}
