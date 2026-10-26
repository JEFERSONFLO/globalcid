import { BadRequestException, Injectable } from '@nestjs/common';
import { TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaPanelBusDevicesRepository {
  async createFcmTokenWeb(
    data: TokenFcmDtoWeb,
    companyUserId: string,
  ): Promise<boolean> {
    if (!data.fcmToken) {
      throw new BadRequestException('El token FCM es obligatorio.');
    }

    const user = await prisma.companyUser.findUnique({
      where: { id: companyUserId },
      select: { id: true },
    });

    if (!user) {
      throw new BadRequestException('Usuario de empresa no encontrado.');
    }

    await prisma.companyUserSession.updateMany({
      where: {
        companyUserId,
        isActive: true,
        expiresAt: { gt: new Date() },
      },
      data: {
        tokenfcm: data.fcmToken,
      },
    });

    return true;
  }
}
