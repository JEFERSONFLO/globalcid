import { Injectable } from "@nestjs/common";
import { DeviceInfoDto } from "src/aplication/dtos/app/devices/device-info.dto";
import { TokenFcmDto, TokenFcmDtoWeb } from "src/aplication/dtos/devices/tokenFcmDto";
import { PrismaDevicesRepository } from "src/infrastructure/persistence/prisma/app/devices/devices.repository";
@Injectable()
export class DevicesUseCase {
    constructor(private readonly devicesRepository: PrismaDevicesRepository) { }
    async createFcmToken(data: TokenFcmDto, accountId: string): Promise<any> {
        return await this.devicesRepository.createFcmToken(data, accountId);
    }
    async createFcmTokenweb(data: TokenFcmDtoWeb, accountId: string): Promise<any> {
        return await this.devicesRepository.createFcmTokenweb(data, accountId);
    }

    async getSessionHistory(accountId: string): Promise<any> {
        return await this.devicesRepository.getSessionHistory(accountId);
    }

    async sessionInfoDevice(accountId: string, data: DeviceInfoDto): Promise<any> {
        return await this.devicesRepository.sessionInfoDevice(accountId, data);
    }
}