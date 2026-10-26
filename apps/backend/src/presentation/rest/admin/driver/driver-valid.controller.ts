import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DriverValid, DriverValidGeneral } from 'src/aplication/dtos/app/driver/driver-valid.dto';
import { DriverValidUseCase } from 'src/aplication/use-cases/app/driver/driver/driver-valid.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from '../../common/decorators/admin/require-permission.decorator';
@ApiTags('Panel - Admin - Driver - Validate')
@Controller('driver-valid')
export class DriverValidController {
  constructor(private readonly driverValidUseCase: DriverValidUseCase) { }

  @ApiBearerAuth('access-token')
  @AdminAuthorized('validate_drivers')
  @Post('/face')
  async validFace(@CurrentAdmin() admin: any, @Body() data: DriverValid) {
    return this.driverValidUseCase.validFace(admin.id, data);
  }
  @ApiBearerAuth('access-token')
  @AdminAuthorized('validate_drivers')
  @Post('/Document')
  async validDocument(@CurrentAdmin() admin: any, @Body() data: DriverValid) {
    return this.driverValidUseCase.validDocument(admin.id, data);
  }

  @ApiBearerAuth('access-token')
  @AdminAuthorized('validate_drivers')
  @Post('/Vehicle/Photo')
  async validVehiclePhotos(@CurrentAdmin() admin: any, @Body() data: DriverValid) {
    return this.driverValidUseCase.validVehiclePhotos(admin.id, data);
  }
  @ApiBearerAuth('access-token')
  @AdminAuthorized('validate_drivers')
  @Post('/general')
  async validDriverGeneral(@CurrentAdmin() admin: any, @Body() data: DriverValidGeneral) {
    return this.driverValidUseCase.validDriverGeneral(admin.id, data);
  }
}
