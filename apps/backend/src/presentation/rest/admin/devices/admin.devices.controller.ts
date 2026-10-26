import {
    Body,
    Controller,
    Get,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { AdminDevicesUseCase } from 'src/aplication/use-cases/admin/devices/admin.devices.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';


@Controller('admin/devices')
export class AdminDevicesController {
    constructor(private readonly adminDevicesUseCase: AdminDevicesUseCase) { }


    @AdminAuthorized('manage_admin_devices')
    @Post('token-fcm/web')
    @ApiOperation({
        summary: 'Listar tokens FCM',
        description: 'Este endpoint para guardar los  tokens FCM (Firebase Cloud Messaging) de los dispositivos de los usuarios.',
    })
    @ApiResponse({ status: 200, description: 'Tokens FCM obtenidos correctamente.' })
    @ApiResponse({ status: 500, description: 'Error interno del servidor.' })
    async tokenFcmweb(@Body() data: TokenFcmDtoWeb, @CurrentAdmin() admin: any) {
        return await this.adminDevicesUseCase.createFcmTokenweb(data, admin.id);
    }
}
