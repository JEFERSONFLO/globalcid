import { Injectable } from "@nestjs/common";
import { AssignPermissionsToRoleDto } from "src/aplication/dtos/CompanyTenant/access/access.dto";

import { PermissionCreateManyDto } from "src/aplication/dtos/CompanyTenant/access/permissions.dto";
import { RoleDto } from "src/aplication/dtos/panelbus/access/role.dto";
import { AccessRepository } from "src/domain/repositories/CompanyTenant/access/access.repository";
import { PrismaPanelBusAccessRepository } from "src/infrastructure/persistence/prisma/panelbus/access/prisma.panel-bus.access.repository";


@Injectable()
export class PanelBusAccessUseCase implements AccessRepository {
    constructor(private readonly accessRepository: PrismaPanelBusAccessRepository) { }


    async companies(companyUserId: string) {
        return this.accessRepository.companies(companyUserId)
    }


    async myAccess(companyUserId: string): Promise<any> {
        return this.accessRepository.myAccess(companyUserId);
    }


    async permissions(companyUserId: string, page: number, limit: number): Promise<any> {
        return this.accessRepository.permissions(companyUserId, page, limit);
    }

    async assignPermissionToRole(companyUserId: string, body: AssignPermissionsToRoleDto): Promise<any> {
        return this.accessRepository.assignPermissionsToRole(companyUserId, body);
    }

    async removePermission(companyUserId: string, body: AssignPermissionsToRoleDto): Promise<any> {
        return this.accessRepository.removePermission(companyUserId, body);
    }
    async roles(companyUser: string, page: number, limit: number) {

        return this.accessRepository.roles(companyUser, page, limit);
    }

    async createRole(companyUserId: string, data: RoleDto) {
        return this.accessRepository.createRole(companyUserId, data)
    }


    async rolesforId(companyUser: string, id: string) {

        return this.accessRepository.rolesforId(companyUser, id);
    }
    async createPermissions(data: PermissionCreateManyDto) {
        return this.accessRepository.createPermissions(data)
    }
    async createPermissionsToCompany(companyUser: string) {
        return this.accessRepository.createPermissionsToCompany(companyUser)
    }


    async roledetele(companyUserId: string, id: string) {
        return this.accessRepository.roleToggleStatus(companyUserId, id);
    }


}