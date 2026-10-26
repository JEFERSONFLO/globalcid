import { Injectable } from "@nestjs/common";
import { CreatePanelBusUserDto } from "src/aplication/dtos/panelbus/user/create-user.dto";
import { UpdateUserBusDto } from "src/aplication/dtos/panelbus/company-tenant/users/user-management.dto";
import { PrismaUserManagementRepository } from "src/infrastructure/persistence/prisma/panelbus/company-tenant/users/user.management.repository";
import { RolesAdmin } from "src/presentation/rest/panelbus/companytenant/subjectToCompany/subject.to.company.controller";

@Injectable()
export class UserManagementUseCase {

    constructor(private readonly usermanagementrepository: PrismaUserManagementRepository) { }


    async DisableEnable(adminId: string, id: string) {
        return this.usermanagementrepository.DisableEnable(adminId, id)

    }
    async adminAll(
        adminId: string,
        page: number,
        limit: number,
        role?: RolesAdmin) {
        return this.usermanagementrepository.adminAll(adminId, page, limit,role);
    }

    async update(adminId: string, id: string, data: UpdateUserBusDto) {
        return this.usermanagementrepository.update(adminId, id, data);
    }
    async create(adminId: string, createAdminDto: CreatePanelBusUserDto) {
        return this.usermanagementrepository.create(adminId, createAdminDto);
    }
}