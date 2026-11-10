import { Injectable } from '@nestjs/common';
import { DeviceInfoDto } from 'src/aplication/dtos/app/devices/device-info.dto';
import { TokenFcmDto, TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { DevicesRepository } from 'src/domain/repositories/app/devices/devices.repository';
import { prisma } from 'src/lib/prisma';
import { accountValidUser } from 'src/utils/admin-utils';

@Injectable()
export class PrismaDevicesRepository implements DevicesRepository {
  async createFcmToken(data: TokenFcmDto, accountId: string): Promise<any> {
    try {
      const user = await prisma.user.findUnique({
        where: { account_id: accountId },
      });

      if (!user) {
        throw new Error(`Usuario no encontrado con account_id: ${accountId}`);
      }

      const existingToken = await prisma.fcmToken.findFirst({
        where: { token: data.fcmToken },
      });
      let token;
      if (existingToken) {
        await prisma.fcmToken.updateMany({
          where: { token: data.fcmToken },
          data: {
            userId: user.id,
            platform: data.platform,
            deviceBrand: data.deviceBrand,
            deviceModel: data.deviceModel,
          },
        });
        token = await prisma.fcmToken.findUnique({
          where: { id: existingToken.id },
        });
      } else {
        token = await prisma.fcmToken.create({
          data: {
            token: data.fcmToken,
            platform: data.platform,
            deviceBrand: data.deviceBrand,
            deviceModel: data.deviceModel,
            userId: user.id,
          },
        });
      }
      await prisma.session.updateMany({
        where: {
          token: data.fcmToken,
          account_id: { not: accountId },
        },
        data: { token: null },
      });
      await prisma.session.updateMany({
        where: {
          account_id: accountId,
          is_active: true,
        },
        data: {
          token: data.fcmToken,
        },
      });

      return token;
    } catch (error) {
      console.error('Error al crear el token FCM:', error);
      throw new Error('Error al crear el token FCM');
    }
  }

  async createFcmTokenweb(data: TokenFcmDtoWeb, accountId: string): Promise<any> {
    try {
      const user = await prisma.user.findUnique({
        where: { account_id: accountId },
      });

      if (!user) {
        throw new Error(`Usuario no encontrado con account_id: ${accountId}`);
      }

      await prisma.adminSession.updateMany({
        where: {
          adminId: accountId,
          isActive: true,
        },
        data: {
          tokenfcm: data.fcmToken,
        },
      });

      return true;
    } catch (error) {
      console.error('Error al crear el token FCM:', error);
      throw new Error('Error al crear el token FCM');
    }
  }

  async getSessionHistory(accountId: string): Promise<any> {
    const account = accountValidUser(accountId);
    const sessions = await prisma.session.findMany({
      where: {
        account_id: (await account).id,
      },
      orderBy: [{ is_active: 'desc' }, { created_at: 'desc' }],
      select: {
        id: true,
        created_at: true,
        is_active: true,
        loginLog: {
          select: {
            id: true,
            login_time: true,
            ip_address: true,
            user_agent: true,
            device_brand: true,
            device_model: true,
            device_os: true,
            browser_name: true,
            browser_version: true,
          },
        },
      },
    });

    return sessions;
  }

  async sessionInfoDevice(accountId: string, data: DeviceInfoDto): Promise<any> {
    const account = await accountValidUser(accountId);

    // Buscar la sesión activa con su loginLog asociado
    const activeSession = await prisma.session.findFirst({
      where: { account_id: account.id, is_active: true },
      include: { loginLog: true },
    });

    if (!activeSession || !activeSession.loginLog) return null;

    // Actualizar la información del dispositivo en la tabla loginLog
    const updateInfo = await prisma.loginLog.update({
      where: { id: activeSession.loginLog.id },
      data: {
        device_brand: data.deviceBrand,
        device_model: data.deviceModel,
        device_os: data.deviceOs,
        browser_name: data.browserName,
        browser_version: data.browserVersion,
      },
    });

    return updateInfo;
  }
}
