import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { SkipThrottle, Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';
import { ChangePassword, UpdateUserDto } from 'src/aplication/dtos/CompanyTenant/users/users.dto';
import { UsersUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/users/Users.use-case';

import { CurrentAdminCompany } from 'src/common/decorators/current-admin-company.decorator';
import { AdmincompanyTenantJwtGuard } from 'src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard';

@ApiTags('Panel - Bus - User - Auth')

@Controller('comapny/user/auth')
export class UsersController {
  constructor(private readonly usersUseCase: UsersUseCase) { }
  @ApiBearerAuth('access-token')
  @UseGuards(AdmincompanyTenantJwtGuard)
  @ApiConsumes('multipart/form-data')
  @Post('avatar/update')
  @UseInterceptors(
    FileInterceptor('avatarurl', {
      dest: './tmp',
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async updateAvatar(@UploadedFile() file: Express.Multer.File, @CurrentAdminCompany() admin: any) {
    if (!file) {
      throw new BadRequestException('No se envió ningún archivo');
    }

    // Llamada al UseCase
    return this.usersUseCase.updateAvatar(admin.id, file);
  }

  @Throttle({
    default: {
      limit: 5,
      ttl: 10000,
    },
  })
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('me')
  async me(@CurrentAdminCompany() admin: any) {
    return this.usersUseCase.me(admin.id);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Patch('me')
  async update_me(@CurrentAdminCompany() admin: any, @Body() data: UpdateUserDto) {
    return this.usersUseCase.update_me(admin.id, data);
  }
  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('reset/password')
  async resetPassword(@CurrentAdminCompany() admin: any) {
    return this.usersUseCase.resetPassword(admin.id);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Get('change-password/:token')
  async changePasswordPage(
    @Param('token') token: string, @Res() res: Response) {
    const filePath = join(__dirname, '../../../../public/change-password.html');
    let html = readFileSync(filePath, 'utf8');
    html = html.replace('{{TOKEN}}', token);
    res.type('text/html').send(html);
  }

  @UseGuards(AdmincompanyTenantJwtGuard)
  @Post('validations/password/')
  async validationsPassword(@CurrentAdminCompany() admin: any, @Body() data: ChangePassword) {
    return this.usersUseCase.validationsPassword(admin.id, data);
  }
}
