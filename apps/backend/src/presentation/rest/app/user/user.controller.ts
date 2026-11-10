import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserLocationDto } from 'src/aplication/dtos/app/user/user.location.dto';
import { UserUpdateDto } from 'src/aplication/dtos/app/user/user.update.dto';
import { UserUseCase } from 'src/aplication/use-cases/app/user/user.use-case';
import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { User } from 'src/domain/entities/user.entity';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Aplication - User - Auth')
@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(
    private readonly userUseCase: UserUseCase,
  ) { }
  @ApiBearerAuth('access-token')
  @UseGuards(AdminJwtGuard)
  @Get('all')
  async findAll(@CurrentAdmin() admin: any): Promise<any> {
    //  console.log(admin.id, admin.role);
    return this.userUseCase.findAll(admin.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('me')
  async findOne(@CurrentAccount() account: any) {
    return this.userUseCase.userMe(account.id);
  }

  @Patch('me/update')
  @UseGuards(JwtGuard)
  @UseInterceptors(
    FileInterceptor('avatar', {
      dest: './tmp',
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async updateMe(
    @CurrentAccount() account: any,
    @UploadedFile() avatarFile: Express.Multer.File,
    @Body() data: UserUpdateDto,
  ) {
    return this.userUseCase.updateMe(account.id, data, avatarFile);
  }

  /* usuario por Id*/
  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Get('/:id')
  async findById(@Param('id') id: string): Promise<User> {
    return this.userUseCase.findById(id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtGuard)
  @Post('location-my')
  async locationMy(
    @CurrentAccount() account: any,
    @Body() data: UserLocationDto,
  ) {
    return this.userUseCase.locationMy(account.id, data);
  }
}
