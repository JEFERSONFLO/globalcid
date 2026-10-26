import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { FaceGalleryDto } from 'src/aplication/dtos/app/driver/no-account/galery-face.driver.dto';
import {
  RegisterDriverDto,
  RegisterDriverDtoAccount,
} from 'src/aplication/dtos/app/driver/no-account/register-driver.dto';
import {
  RegisterSeatsDto,
  SeatDto,
} from 'src/aplication/dtos/app/driver/no-account/register-seat.dto';
import { UploadDocumentDto } from 'src/aplication/dtos/app/driver/no-account/upload.document.driver.dto';
import { VehiclesDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.dto';
import { GaleryPhotosDto } from 'src/aplication/dtos/app/driver/no-account/vehicles.photos.driver.dto';
import { RoutesDriver } from 'src/aplication/dtos/app/driver/register-driver.dto';

import { RegisterDto } from 'src/aplication/dtos/app/auth/register.dto';
import { RegisterUseCase } from 'src/aplication/use-cases/app/auth/register.use-case';
import { RegisterDriverUseCase } from 'src/aplication/use-cases/app/driver/driver/register-driver.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Aplication -  Register - Driver')
@Controller('register-driver')
export class RegisterDriverController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly registerDriverUseCase: RegisterDriverUseCase,

    private readonly fileUploadService: FileUploadService,
  ) { }
  /* Crear cuenta de usuario para el conductor 1step */
  @ApiOperation({ summary: 'Crear cuenta de usuario para el conductor 1step' })
  @ApiBody({ type: RegisterDto })
  @Post('create/user')
  async createuser(@Body() data: RegisterDto) {
    return this.registerUseCase.execute(data);
  }

  /* Crear perfil de conductor 2step */
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Crear perfil de conductor 2step',
  })
  @ApiBody({ type: RegisterDriverDto })
  @UseInterceptors(
    FileInterceptor('avatarUrl', {
      dest: './tmp',
      limits: { fileSize: 5 * 1024 * 1024 }, // 10MB
    }),
  )
  @Post('create/profile/driver')
  async createProfileDriver(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: RegisterDriverDto,
  ) {
    if (!file) {
      throw new Error('No se envió ningún archivo');
    }
    const urlPublica = await this.fileUploadService.uploadAvatarDriver(
      data.iduser,
      file,
    );
    data.avatar = urlPublica;
    return this.registerDriverUseCase.registerDriver(data);
  }
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Crear perfil de conductor 2step',
  })
  @ApiBody({ type: RegisterDriverDtoAccount })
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
    @CurrentAccount() account: any,
  ) {
    if (!file) {
      throw new Error('No se envió ningún archivo');
    }
    const dataID = (data.iduser = account.id);
    const urlPublica = await this.fileUploadService.uploadAvatarDriver(
      dataID,
      file,
    );
    data.avatar = urlPublica;

    return this.registerDriverUseCase.createProfileDriverAccount(data);
  }
  /* Subir foto de todos los perfiles del conductor 3step */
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
  ) {
    if (!file) {
      throw new Error('No se envió ningún archivo');
    }

    // Subir archivo y obtener URL pública
    const urlPublica = await this.fileUploadService.uploadDriverFace(
      data.type,
      data.driverId || '',
      file,
    );

    data.url = urlPublica;

    // Llamar caso de uso
    return this.registerDriverUseCase.faceGallery(data);
  }

  /* Crear vehiculo del conductor 4step*/
  @ApiOperation({
    summary: 'Crear vehiculo del conductor 4step',
  })
  @ApiBody({ type: VehiclesDto })
  @Post('create/vehicle')
  async createVehicle(@Body() data: VehiclesDto) {
    return this.registerDriverUseCase.createVehicle(data);
  }

  /* Subir documentos del vehiculo 5step */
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
  ) {
    if (!file) {
      throw new Error('No se envió ningún archivo');
    }
    // Subir archivo y obtener URL pública
    const urlPublica = await this.fileUploadService.uploadDocumentVehicle(
      data.type,
      data.driverId || '',
      file,
    );

    data.fileUrl = urlPublica;
    return this.registerDriverUseCase.uploadDocumentVehicle(data);
  }

  /* subir fotos del vehiculo 6sep */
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
  ) {
    if (!file) {
      throw new Error('No se envió ningún archivo');
    }

    const urlPublica = await this.fileUploadService.uploadGalleryVehicles(
      data.driverId || '',
      file,
    );
    data.url = urlPublica;
    return this.registerDriverUseCase.addGalleryPhotos(data);
  }

  @ApiOperation({
    summary: 'Seleccionar tres rutas las cuales va a usar el conductor 7step',
  })
  @ApiBody({ type: RegisterSeatsDto })
  @Post('seat/vehicles')
  async registerSeatsVehicle(@Body() data: RegisterSeatsDto) {
    return this.registerDriverUseCase.registerSeatsVehicle(data);
  }

  @ApiOperation({
    summary: 'Seleccionar tres rutas las cuales va a usar el conductor 8step',
  })
  @ApiBody({ type: RoutesDriver })
  @Post('Routes')
  async registerRoutesDriver(@Body() data: RoutesDriver) {
    return this.registerDriverUseCase.registerRoutesDriver(data);
  }
}
