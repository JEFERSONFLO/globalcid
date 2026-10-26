import { Injectable } from '@nestjs/common';
import { TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { PrismaPanelBusDevicesRepository } from 'src/infrastructure/persistence/prisma/panelbus/devices/panel-bus.devices.repository';

@Injectable()
export class PanelBusDevicesUseCase {
  constructor(
    private readonly panelBusDevicesRepository: PrismaPanelBusDevicesRepository,
  ) { }

  async createFcmTokenWeb(
    data: TokenFcmDtoWeb,
    companyUserId: string,
  ): Promise<boolean> {
    return this.panelBusDevicesRepository.createFcmTokenWeb(
      data,
      companyUserId,
    );
  }
}
