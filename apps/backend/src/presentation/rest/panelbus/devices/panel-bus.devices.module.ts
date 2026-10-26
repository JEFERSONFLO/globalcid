import { Module } from '@nestjs/common';
import { PanelBusDevicesUseCase } from 'src/aplication/use-cases/panelbus/devices/panel-bus.devices.use-case';
import { PrismaPanelBusDevicesRepository } from 'src/infrastructure/persistence/prisma/panelbus/devices/panel-bus.devices.repository';
import { PanelBusDevicesController } from './panel-bus.devices.controller';

@Module({
  controllers: [PanelBusDevicesController],
  providers: [PanelBusDevicesUseCase, PrismaPanelBusDevicesRepository],
})
export class PanelBusDevicesModule { }
