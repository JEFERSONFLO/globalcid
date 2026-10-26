import { TokenFcmDtoWeb } from "src/aplication/dtos/devices/tokenFcmDto";
import { PrismaAdminDevicesRepository } from "src/infrastructure/persistence/prisma/admin/devices/admin.devices.repository";
import { Injectable } from '@nestjs/common';
@Injectable()
export class AdminDevicesUseCase {
    constructor(private readonly adminDevicesRepository: PrismaAdminDevicesRepository) { }

    async createFcmTokenweb(data: TokenFcmDtoWeb, accountId: string): Promise<any> {
        return await this.adminDevicesRepository.createFcmTokenweb(data, accountId);
    }
}