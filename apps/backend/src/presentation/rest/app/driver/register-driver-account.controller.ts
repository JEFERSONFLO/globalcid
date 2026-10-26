import { Body, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FaceGalleryDto } from 'src/aplication/dtos/app/driver/no-account/galery-face.driver.dto';
import { RegisterDriverDtoAccount } from 'src/aplication/dtos/app/driver/no-account/register-driver.dto';
import {
  RegisterSeatsDto,
  SeatLayoutDtoV2,
} from 'src/aplication/dtos/app/driver/no-account/register-seat.dto';
import { UploadDocumentDto } from 'src/aplication/dtos/app/driver/no-account/upload.document.driver.dto';
import { VehiclesDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.dto';

import { GaleryPhotosDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.photos.driver.dto';
import { RoutesDriver } from 'src/aplication/dtos/app/driver/register-driver.dto';

import { RegisterDriverAccountUseCase } from 'src/aplication/use-cases/app/auth/register-driver-account.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';

interface AuthenticatedAccount {
  id: string;
}
@ApiTags('Aplication -  Register - Driver - Auth - User')
@Controller('register-driver-account-guard')
export class RegisterDriverAccountController {
  constructor(private readonly registerDriverUseCase: RegisterDriverAccountUseCase) {}

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('step/postion')
  async stepPosition(@CurrentAccount() account: AuthenticatedAccount) {
    return this.registerDriverUseCase.stepPosition(account.id);
  } 

  @UseInterceptors(
    FileInterceptor('avatarUrl', {
      dest: './tmp',
      limits: { fileSize: 5 * 1024 * 1024 }, // 10MB
    }),
  )
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('create/profile/driver/account')
  async createProfileDriverAccount(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: RegisterDriverDtoAccount,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.createProfileDriverAccount(data, file, account.id);
  }
  /* Subir foto de todos los perfiles del conductor 3step */
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({
    summary: 'Subir foto de todos los perfiles del conductor 3step',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: FaceGalleryDto })
  @Post('photos/face/user')
  @UseInterceptors(
    FileInterceptor('faceurl', {
      dest: './tmp',
      limits: { fileSize: 5 * 1024 * 1024 }, // 10MB
    }),
  )
  async photsfaceUser(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: FaceGalleryDto,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.faceGallery(data, file, account.id);
  }

  /* Crear vehiculo del conductor 4step*/
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({
    summary: 'Crear vehiculo del conductor 4step',
  })
  @ApiBody({ type: VehiclesDto })
  @Post('create/vehicle')
  async createVehicle(@Body() data: VehiclesDto, @CurrentAccount() account: AuthenticatedAccount) {
    return this.registerDriverUseCase.createVehicle({
      ...data,
      driverId: account.id,
    });
  }

  /* Subir documentos del vehiculo 5step */
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Subir documentos del vehiculo 5step',
  })
  @Post('upload/document/vehicle')
  @UseInterceptors(
    FileInterceptor('documenturl', {
      dest: './tmp',
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async uploadDocumentVehicle(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: UploadDocumentDto,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.uploadDocumentVehicle(data, file, account.id);
  }

  /* subir fotos del vehiculo 6sep */
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: GaleryPhotosDto })
  @ApiOperation({
    summary: 'subir fotos del vehiculo 6step',
  })
  @Post('addGalleryPhotos')
  @UseInterceptors(
    FileInterceptor('phofile', {
      dest: './tmp',
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async addGalleryPhotos(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: GaleryPhotosDto,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.addGalleryPhotos(data, file, account.id);
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({
    summary: 'Configuración de los asientos en su layouts',
  })
  @ApiBody({ type: RegisterSeatsDto })
  @Post('seat/vehicles')
  async registerSeatsVehicle(
    @Body() data: RegisterSeatsDto,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.registerSeatsVehicle({
      ...data,
      driverId: account.id,
    });
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({
    summary: 'Configuración de los asientos en su layouts',
  })
  @ApiBody({ type: SeatLayoutDtoV2 })
  @Post('seat/v2/vehicles')
  async registerSeatsVehicleV2(
    @Body() data: SeatLayoutDtoV2,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.registerSeatsVehicleV2({
      ...data,
      driverId: account.id,
    });
  }
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @ApiOperation({
    summary: 'Seleccionar tres rutas las cuales va a usar el conductor 8step',
  })
  @ApiBody({ type: RoutesDriver })
  @Post('Routes')
  async registerRoutesDriver(
    @Body() data: RoutesDriver,
    @CurrentAccount() account: AuthenticatedAccount,
  ) {
    return this.registerDriverUseCase.registerRoutesDriver({
      ...data,
      driverId: account.id,
    });
  }
}
