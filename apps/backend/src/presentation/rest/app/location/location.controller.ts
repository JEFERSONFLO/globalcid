import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  LocationDto,
  ValidationLocationDto,
} from 'src/aplication/dtos/app/location/location.dto';
import { LocationUseCase } from 'src/aplication/use-cases/app/location/location.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

@ApiBearerAuth('access-token')
@ApiTags('Aplication - Location - Management')
@Controller('location')
export class LocationController {
  constructor(private readonly locationUseCase: LocationUseCase) { }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('validation/location')
  async findAll(
    @CurrentAccount() account: any,
    @Body() data: ValidationLocationDto,
  ) {
    return this.locationUseCase.execute(account.id, data);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('my-location/update')
  async myLocation(@CurrentAccount() account: any, data: LocationDto) {
    return this.locationUseCase.myLocation(account.id, data);
  }
}
