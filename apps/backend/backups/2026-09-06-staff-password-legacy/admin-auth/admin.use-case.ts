import { Injectable } from '@nestjs/common';
import { PaymentType } from 'generated/prisma/client';
import * as path from 'path';
import { LogoUpdate, UpdateCompanyDtoAdm } from 'src/aplication/dtos/admin/company-admin.dto';
import { LogoUpdateUser, UpdateUserDtoAdm } from 'src/aplication/dtos/admin/create-admin.dto';
import { CreatePaymentGatewayConfigDto, UpdatePaymentGatewayConfigDto } from 'src/aplication/dtos/admin/payment-gateway-config.dto';
import { UpdateRadiusDto } from 'src/aplication/dtos/admin/radius.dto';
import { CreateManyRouteDto } from 'src/aplication/dtos/admin/route.dto';
import { ChangePassword } from 'src/aplication/dtos/CompanyTenant/users/users.dto';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { PrismaAdminRepository } from 'src/infrastructure/persistence/prisma/admin/admin/admin.repository';
import { PrismaPaymentRepository } from 'src/infrastructure/persistence/prisma/app/trip/Payment.repository';
import {
    ToggleRouteStatusDto,
    UpdateRouteDto,
} from 'src/presentation/rest/admin/dashboard/dashboard.admin.controller';
@Injectable()
export class AdminUseCase {
    constructor(private readonly AdminRepository: PrismaAdminRepository,
        private readonly fileUploadService: FileUploadService,
        private readonly paymentRepository: PrismaPaymentRepository
    ) { }
    async updateCompanyAvatar(adminId: string, data: LogoUpdate, avatarFile: Express.Multer.File) {
        /*  const company = await AccountCompany(adminId) */

        if (avatarFile) {
            const urlPublica = await this.fileUploadService.uploadGeneric(avatarFile, {
                mimetypesAllowed: ['image/jpeg', 'image/png', 'image/webp'],
                remotePath: `/Files/companies/1/company/avatar`,
                urlBase: `https://globalcid.vynacode.com/uploads/Files/companies/1/company/avatar`,
                fileNameGenerator: (file) => `avatar_1${path.extname(file.originalname)}`,
            });

            data.logoUrl = urlPublica;
        }

        return this.AdminRepository.updateCompanyAvatar(adminId, data);
    }
    async meUpdateAvatar(adminId: string, data: LogoUpdateUser, avatarFile: Express.Multer.File) {
        /*     const company = await AccountCompany(adminId) */

        if (avatarFile) {
            const urlPublica = await this.fileUploadService.uploadGeneric(avatarFile, {
                mimetypesAllowed: ['image/jpeg', 'image/png', 'image/webp'],
                remotePath: `/Files/companies/1/admins/${adminId}/avatar`,
                urlBase: `https://globalcid.vynacode.com/uploads/Files/companies/1/admins/${adminId}/avatar`,
                fileNameGenerator: (file) => `avatar_${adminId}${path.extname(file.originalname)}`,
            });

            data.avatar = urlPublica;
        }

        return this.AdminRepository.meUpdateAvatar(adminId, data);
    }

    async resetPassword(adminId: string) {
        return this.AdminRepository.resetPassword(adminId);
    }

    async validationsPassword(adminId: string, data: ChangePassword) {
        return this.AdminRepository.validationsPassword(adminId, data);
    }
    async meUpdate(adminId: string, data: UpdateUserDtoAdm) {
        return this.AdminRepository.meUpdate(adminId, data);
    }
    async me(adminId: string) {
        return this.AdminRepository.me(adminId);
    }
    async createRoute(dto: CreateManyRouteDto) {
        return this.AdminRepository.createRoutes(dto.routes);
    }

    async updateRoute(id: string, dto: UpdateRouteDto) {
        return this.AdminRepository.updateRoute(id, dto);
    }

    async toggleRouteStatus(id: string, dto: ToggleRouteStatusDto) {
        return this.AdminRepository.toggleRouteStatus(id, dto);
    }

    async allRoutes(adminId: string, page: number, limit: number) {
        return this.AdminRepository.allRoutes(adminId, page, limit);
    }

    async recentDrivers(adminId: string) {
        return this.AdminRepository.recentDrivers(adminId);
    }

    async charDriverStatus(adminId: string) {
        return this.AdminRepository.charDriverStatus(adminId);
    }

    async createTask(adminId: string, title: string) {
        return this.AdminRepository.createTask(adminId, title);
    }

    async deleteTask(adminId: string, taskId: string) {
        return this.AdminRepository.deleteTask(adminId, taskId);
    }

    async allTasks(adminId: string) {
        return this.AdminRepository.allTasks(adminId);
    }

    async toggleTaskStatus(adminId: string, taskId: string, completed: boolean) {
        return this.AdminRepository.toggleTaskStatus(adminId, taskId, completed);
    }

    async createQuickAccess(adminId: string, data: any) {
        return this.AdminRepository.createQuickAccess(adminId, data);
    }

    async deleteQuickAccess(adminId: string, quickAccessId: string) {
        return this.AdminRepository.deleteQuickAccess(adminId, quickAccessId);
    }

    async getAllQuickAccess(adminId: string) {
        return this.AdminRepository.getAllQuickAccess(adminId);
    }
    async getAllUserTypes(adminId: string) {
        return this.AdminRepository.getAllUserTypes(adminId);
    }
    async getcharts(adminId: string) {
        return this.AdminRepository.getCharts(adminId);
    }

    async updateCompany(adminId: string, data: UpdateCompanyDtoAdm) {
        return this.AdminRepository.updateCompany(adminId, data);
    }

    async companyMy(adminId: string) {
        return this.AdminRepository.companyMy(adminId)
    }

    async listCompany(adminId: string) {
        return this.AdminRepository.listCompany(adminId);
    }

    async toggleCompanyStatus(adminId: string, companyId: string) {
        return this.AdminRepository.toggleCompanyStatus(adminId, companyId);
    }
    async createPaymentGateway(adminId: string, data: CreatePaymentGatewayConfigDto) {
        return this.AdminRepository.createPaymentGateway(adminId, data);
    }

    async updatePaymentGateway(adminId: string, data: UpdatePaymentGatewayConfigDto) {
        return this.AdminRepository.updatePaymentGateway(adminId, data);
    }

    async getPaymentGatewayConfig(adminId: string, type: PaymentType) {
        return this.AdminRepository.getPaymentGatewayConfig(adminId, type);
    }

    async updateRadius(adminId: string, dto: UpdateRadiusDto) {
        return this.AdminRepository.updateRadius(adminId, dto)
    }

    async getRadius(adminId: string) {
        return this.AdminRepository.getRadius(adminId)
    }

    async getAllDriverPayments(adminId: string) {
        return this.paymentRepository.getAllDriverPayments(adminId)
    }
    async getRatings(driverId?: string, from?: string, to?: string) {
        return this.AdminRepository.getRatings(
            driverId,
            from,
            to
        );
    }
}
