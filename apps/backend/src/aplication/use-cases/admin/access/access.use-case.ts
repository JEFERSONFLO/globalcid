import { Injectable } from "@nestjs/common";
import { AssignPermissionsToRoleDto } from "src/aplication/dtos/CompanyTenant/access/access.dto";

import { PermissionCreateDto, PermissionCreateManyDto } from "src/aplication/dtos/CompanyTenant/access/permissions.dto";
import { AccessRepository } from "src/domain/repositories/CompanyTenant/access/access.repository";
import { PrismaAccessRepository } from "src/infrastructure/persistence/prisma/admin/access/prismaaccess.repository";


@Injectable()
export class AccessUseCase implements AccessRepository {
    constructor(private readonly accessRepository: PrismaAccessRepository) { }


    async companies(companyUserId: string) {
        return this.accessRepository.companies(companyUserId)
    }


    async myAccess(adminId: string): Promise<any> {
        return this.accessRepository.myAccess(adminId);
    }


    async permissions(companyUserId: string): Promise<any> {
        return this.accessRepository.permissions(companyUserId);
    }

    async assignPermissionToRole(body: AssignPermissionsToRoleDto): Promise<any> {
        return this.accessRepository.assignPermissionsToRole(body);
    }

    async removePermission(body: AssignPermissionsToRoleDto): Promise<any> {
        return this.accessRepository.removePermission(body);
    }
    async roles(companyUser: string, page: number, limit: number) {

        return this.accessRepository.roles(companyUser, page, limit);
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
}