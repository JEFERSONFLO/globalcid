import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DeviceInfoDto } from 'src/aplication/dtos/app/devices/device-info.dto';
import { TokenFcmDto, TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { DevicesUseCase } from 'src/aplication/use-cases/app/devices/devices.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@ApiTags('Aplication - Devices - Management')
@Controller('devices')
export class DevicesController {
    constructor(private readonly devicesUseCase: DevicesUseCase) { }
    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @Post('token-fcm')
    @ApiOperation({
        summary: 'Listar tokens FCM',
        description: 'Este endpoint para guardar los  tokens FCM (Firebase Cloud Messaging) de los dispositivos de los usuarios.',
    })
    @ApiResponse({ status: 200, description: 'Tokens FCM obtenidos correctamente.' })
    @ApiResponse({ status: 500, description: 'Error interno del servidor.' })
    async tokenFcm(@Body() data: TokenFcmDto, @CurrentAccount() account: any) {
        return await this.devicesUseCase.createFcmToken(data, account.id);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(AdminJwtGuard)
    @Post('token-fcm/web')
    @ApiOperation({
        summary: 'Listar tokens FCM',
        description: 'Este endpoint para guardar los  tokens FCM (Firebase Cloud Messaging) de los dispositivos de los usuarios.',
    })
    @ApiResponse({ status: 200, description: 'Tokens FCM obtenidos correctamente.' })
    @ApiResponse({ status: 500, description: 'Error interno del servidor.' })
    async tokenFcmweb(@Body() data: TokenFcmDtoWeb, @CurrentAdmin() admin: any) {
        return await this.devicesUseCase.createFcmTokenweb(data, admin.id);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @Get('Session/history')
    @ApiOperation({
        summary: 'Obtener historial de sesiones',
        description: 'Este endpoint permite obtener el historial de sesiones del usuario.',
    })
    @ApiResponse({ status: 200, description: 'Historial de sesiones obtenido correctamente.' })
    @ApiResponse({ status: 500, description: 'Error interno del servidor.' })
    async sessionHistory(@CurrentAccount() account: any) {
        return await this.devicesUseCase.getSessionHistory(account.id);
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @Post('Session/Info/device')
    @ApiOperation({
        summary: 'Obtener informacion del dispositivo',
        description: 'Este endpoint permite obtener la informacion del dispositivo de la sesion actual.',
    })
    @ApiResponse({ status: 200, description: 'Informacion del dispositivo obtenida correctamente.' })
    @ApiResponse({ status: 500, description: 'Error interno del servidor.' })
    async sessionInfoDevice(@CurrentAccount() account: any, @Body() data: DeviceInfoDto) {
        return await this.devicesUseCase.sessionInfoDevice(account.id, data);
    }




}
