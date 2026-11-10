import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DriverValid, DriverValidGeneral } from 'src/aplication/dtos/app/driver/driver-valid.dto';
import { DriverValidUseCase } from 'src/aplication/use-cases/app/driver/driver/driver-valid.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminAuthContext } from 'src/presentation/rest/common/guards/admin/admin-auth-context';
import { AdminAuthorized } from '../../common/decorators/admin/require-permission.decorator';
@ApiTags('Panel - Admin - Driver - Validate')
@Controller('driver-valid')
export class DriverValidController {
  constructor(private readonly driverValidUseCase: DriverValidUseCase) {}

  @ApiBearerAuth('access-token')
  @AdminAuthorized('review_drivers')
  @Post('/face')
  async validFace(@CurrentAdmin() admin: AdminAuthContext, @Body() data: DriverValid) {
    return this.driverValidUseCase.validFace(admin.id, data);
  }
  @ApiBearerAuth('access-token')
  @AdminAuthorized('review_drivers')
  @Post('/Document')
  async validDocument(@CurrentAdmin() admin: AdminAuthContext, @Body() data: DriverValid) {
    return this.driverValidUseCase.validDocument(admin.id, data);
  }

  @ApiBearerAuth('access-token')
  @AdminAuthorized('review_drivers')
  @Post('/Vehicle/Photo')
  async validVehiclePhotos(@CurrentAdmin() admin: AdminAuthContext, @Body() data: DriverValid) {
    return this.driverValidUseCase.validVehiclePhotos(admin.id, data);
  }
  @ApiBearerAuth('access-token')
  @AdminAuthorized('review_drivers')
  @Post('/general')
  async validDriverGeneral(
    @CurrentAdmin() admin: AdminAuthContext,
    @Body() data: DriverValidGeneral,
  ) {
    return this.driverValidUseCase.validDriverGeneral(admin.id, data);
  }
}
