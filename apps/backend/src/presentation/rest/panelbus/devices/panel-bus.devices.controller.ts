import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { PanelBusDevicesUseCase } from 'src/aplication/use-cases/panelbus/devices/panel-bus.devices.use-case';
import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - Devices')
@Controller('panel-bus/devices')
export class PanelBusDevicesController {
  constructor(
    private readonly panelBusDevicesUseCase: PanelBusDevicesUseCase,
  ) { }

  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('token-fcm/web')
  @ApiOperation({
    summary: 'Guardar token FCM web del panel bus',
    description: 'Guarda el token FCM en la sesion activa del usuario de empresa.',
  })
  @ApiResponse({ status: 200, description: 'Token FCM guardado correctamente.' })
  async tokenFcmWeb(
    @Body() data: TokenFcmDtoWeb,
    @CurrentAdminCompany() admin: any,
  ) {
    return this.panelBusDevicesUseCase.createFcmTokenWeb(data, admin.id);
  }
}
