import { Injectable } from '@nestjs/common';
import { TokenFcmDtoWeb } from 'src/aplication/dtos/devices/tokenFcmDto';
import { prisma } from 'src/lib/prisma';
@Injectable()
export class PrismaAdminDevicesRepository {

    async createFcmTokenweb(
        data: TokenFcmDtoWeb,
        accountId: string,
    ): Promise<any> {
        try {
            const user = await prisma.staffAccount.findUnique({
                where: { id: accountId },
            });

            if (!user) {
                throw new Error(`Usuario no encontrado con account_id:`);
            }

            await prisma.staffSession.updateMany({
                where: {
                    account_id: accountId,
                    is_active: true,
                },
                data: {
                    token: data.fcmToken,
                },
            });

            return true;
        } catch (error) {
            console.error('Error al crear el token FCM:', error);
            throw new Error('Error al crear el token FCM');
        }
    }



}