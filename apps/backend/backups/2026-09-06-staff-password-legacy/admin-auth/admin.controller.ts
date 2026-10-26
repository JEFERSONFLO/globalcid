import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaymentType } from 'generated/prisma/client';
import { LogoUpdate, UpdateCompanyDtoAdm } from 'src/aplication/dtos/admin/company-admin.dto';
import {
  LogoUpdateUser,
  UpdateUserDtoAdm,
} from 'src/aplication/dtos/admin/create-admin.dto';
import { CreatePaymentGatewayConfigDto, UpdatePaymentGatewayConfigDto } from 'src/aplication/dtos/admin/payment-gateway-config.dto';
import { GetRadiusResponseDto, UpdateRadiusDto } from 'src/aplication/dtos/admin/radius.dto';

import { Response } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';
import { ChangePassword } from 'src/aplication/dtos/CompanyTenant/users/users.dto';
import { AdminUseCase } from 'src/aplication/use-cases/admin/admin/admin.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';
@ApiTags('Panel - Admin - User - Auth')
@Controller('admin/user')
export class AdminController {
  constructor(private readonly adminUseCase: AdminUseCase,
  ) { }

  @UseGuards(AdminJwtGuard)
  @Get('me')
  async me(@CurrentAdmin() admin: any) {
    return this.adminUseCase.me(admin.id);
  }


  @UseGuards(AdminJwtGuard)
  @Put('me')
  async meUpdate(@CurrentAdmin() admin: any, @Body() data: UpdateUserDtoAdm) {
    return this.adminUseCase.meUpdate(admin.id, data);
  }

  @UseGuards(AdminJwtGuard)
  @Patch('me/avatar')
  @UseInterceptors(
    FileInterceptor('avatar', {
      dest: './tmp',
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async meUpdateAvatar(
    @CurrentAdmin() admin: any,
    @UploadedFile() avatarFile: Express.Multer.File,
    @Body() data: LogoUpdateUser,
  ) {
    return this.adminUseCase.meUpdateAvatar(admin.id, data, avatarFile);
  }


  @UseGuards(AdminJwtGuard)
  @Post('reset/password')
  async resetPassword(@CurrentAdmin() admin: any) {
    return this.adminUseCase.resetPassword(admin.id)
  }

  @UseGuards(AdminJwtGuard)
  @Get('change-password/:token')
  async changePasswordPage(@Param('token') token: string, @Res() res: Response) {
    const filePath = join(__dirname, '../../../../public/public/change-password.html');
    let html = readFileSync(filePath, 'utf8');
    html = html.replace('{{TOKEN}}', token);
    res.type('text/html').send(html);
  }



  @UseGuards(AdminJwtGuard)
  @Post('validations/password/')
  async validationsPassword(@CurrentAdmin() admin: any, @Body() data: ChangePassword) {

    return this.adminUseCase.validationsPassword(admin.id, data)

  }

  @AdminAuthorized('view_companies')
  @Get('company/me')
  async companyMy(@CurrentAdmin() admin: any) {
    return this.adminUseCase.companyMy(admin.id);
  }


  @AdminAuthorized('update_companies')
  @Patch('update/company')
  async updateCompany(
    @CurrentAdmin() admin: any,
    @Body() data: UpdateCompanyDtoAdm,
  ) {
    return this.adminUseCase.updateCompany(admin.id, data);
  }

  @AdminAuthorized('update_companies')
  @Patch('update/company/avatar')
  @UseInterceptors(
    FileInterceptor('logoUrl', {
      dest: './tmp',
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async updateCompanyAvatar(
    @CurrentAdmin() admin: any,
    @UploadedFile() avatarFile: Express.Multer.File,
    @Body() data: LogoUpdate,
  ) {
    return this.adminUseCase.updateCompanyAvatar(admin.id, data, avatarFile);
  }


  @AdminAuthorized('view_companies')
  @Get('list/company')
  async listCompany(@CurrentAdmin() admin: any) {
    return this.adminUseCase.listCompany(admin.id);
  }

  /* CompanyStatus */

  @AdminAuthorized('manage_company_status')
  @Patch('company/:id/toggle-status')
  async toggleCompanyStatus(
    @CurrentAdmin() admin: any,
    @Param('id') companyId: string,
  ) {
    return this.adminUseCase.toggleCompanyStatus(admin.id, companyId);
  }



  @AdminAuthorized('update_settings')
  @Post('paymentGateway')
  async createPaymentGateway(
    @CurrentAdmin() admin: any,
    @Body() data: CreatePaymentGatewayConfigDto) {
    return this.adminUseCase.createPaymentGateway(admin.id, data);
  }
  // UPDATE (PARCIAL)
  @AdminAuthorized('update_settings')
  @Patch('paymentGateway')
  async updatePaymentGateway(
    @CurrentAdmin() admin: any,
    @Body() data: UpdatePaymentGatewayConfigDto,
  ) {
    return this.adminUseCase.updatePaymentGateway(admin.id, data);
  }


  @AdminAuthorized('view_settings')
  @Get('paymentGateway/get')
  async getPaymentGatewayConfig(
    @CurrentAdmin() admin: any,
    @Query('type') type: PaymentType, // ahora lo recibe como query param
  ) {
    return this.adminUseCase.getPaymentGatewayConfig(admin.id, type);
  }

  @AdminAuthorized('update_settings')
  @Patch('radius')
  @ApiOperation({ summary: 'Actualizar el radio permitido para validación de ubicación' })
  @ApiBody({ type: UpdateRadiusDto })
  @ApiOkResponse({
    description: 'Radio actualizado correctamente',
    schema: {
      example: {
        message: 'Radius actualizado',
        RADIUS_METERS: 1500,
      },
    },
  })
  async updateRadius(
    @CurrentAdmin() admin: any,
    @Body() dto: UpdateRadiusDto,
  ) {
    return this.adminUseCase.updateRadius(admin.id, dto);
  }
  @AdminAuthorized('view_settings')
  @Get('radius')
  @ApiOperation({ summary: 'Obtener el valor actual del radio permitido' })
  @ApiOkResponse({
    description: 'Valor actual del radio permitido',
    type: GetRadiusResponseDto,
  })
  async getRadius(
    @CurrentAdmin() admin: any,
  ) {
    return this.adminUseCase.getRadius(admin.id);
  }


  @AdminAuthorized('view_payments')
  @Get('driver-payments/all')
  async getAllDriverPayments(@CurrentAdmin() admin: any,) {
    return this.adminUseCase.getAllDriverPayments(admin.id)
  }

  @AdminAuthorized('view_ratings')
  @Get('ratings')
  async rating(
    @Query('driverId') driverId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string
  ) {
    return this.adminUseCase.getRatings(
      driverId,
      from,
      to
    );
  }


}



