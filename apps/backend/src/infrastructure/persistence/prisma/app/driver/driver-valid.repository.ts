import {
    UnauthorizedException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    BadGatewayException,
    BadRequestException,
} from '@nestjs/common';
import {
    DriverValid,
    DriverValidGeneral,
} from 'src/aplication/dtos/app/driver/driver-valid.dto';
import { DriverValidRepository } from 'src/domain/repositories/app/driver/driver-valid.repository';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaDriverValidRepository implements DriverValidRepository {
    constructor(
        private readonly firebaseService: FirebaseService,
    ) { }
    async AccountValid(adminId: string) {
        const account = await prisma.account.findFirst({
            where: { id: adminId },
        });
        if (!account) {
            throw new ForbiddenException(
                'No cuenta con los permisos suficientes para acceder a esta función.',
            );
        }
    }
    async validFace(adminId: string, data: DriverValid) {
        /*  await this.AccountValid(adminId); */

        const face = await prisma.driverFace.findFirst({
            where: { id: data.id },
        });

        if (!face) {
            throw new NotFoundException(
                'No se encontro el documento/foto a validar.',
            );
        }

        const update = await prisma.driverFace.update({
            where: { id: face.id },
            data: {
                status: data.status,
                rejectionReason: data.reason,
            },
        });
        return update;
    }

    async validDocument(adminId: string, data: DriverValid) {
        /* await this.AccountValid(adminId); */

        const docuemnt = await prisma.vehicleDocument.findFirst({
            where: { id: data.id },
        });
        if (!docuemnt) {
            throw new NotFoundException(
                'No se encontro el documento/foto a validar.',
            );
        }

        const update = await prisma.vehicleDocument.update({
            where: { id: docuemnt.id },
            data: {
                status: data.status,
                rejectionReason: data.reason,
            },
        });
        return update;
    }

    async validVehiclePhotos(adminId: string, data: DriverValid) {
        /* await this.AccountValid(adminId); */

        const vehiclePhoto = await prisma.vehiclePhoto.findFirst({
            where: { id: data.id },
        });
        if (!vehiclePhoto) {
            throw new NotFoundException(
                'No se encontro el documento/foto a validar.',
            );
        }

        const update = await prisma.vehiclePhoto.update({
            where: { id: vehiclePhoto.id },
            data: {
                status: data.status,
                rejectionReason: data.reason,
            },
        });
        return update;
    }
    async validDriverGeneral(adminId: string, data: DriverValidGeneral) {
        /*  await this.AccountValid(adminId); */
        const driver = await prisma.driverProfile.findUnique({
            where: { id: data.id },
            select: {
                id: true,
                vehicles: { select: { id: true } },
                alias: true,
                avatar: true,
                user: {
                    select: {
                        id: true,
                        account_id: true,
                    },
                },
            },
        });

        if (!driver?.user?.account_id) {
            throw new Error("Driver o account_id no encontrado");
        }

        const session = await prisma.session.findFirst({
            where: { account_id: driver.user.account_id, is_active: true },
            select: {
                id: true,
                token: true
            }
        });

        const vehicleId = driver?.vehicles[0]?.id;
        if (!driver || !vehicleId) {
            throw new BadRequestException('Conductor o vehículo no encontrado');
        }
        // Obtener caras del conductor
        const facesdriver = await prisma.driverFace.findMany({
            where: { driverProfileId: driver.id },
            select: { id: true, type: true, status: true },
        });
        // Obtener documentos del vehículo
        const documents = await prisma.vehicleDocument.findMany({
            where: { vehicleId },
            select: { id: true, type: true, status: true },
        });
        // Obtener fotos del vehículo y normalizar description
        const vehiclePhotos = await prisma.vehiclePhoto.findMany({
            where: { vehicleId },
            select: { id: true, type: true, status: true, description: true },
        }); const tokenFcm = session?.token || ''
        if (data.status === 'Approved') {
            const vehiclePhotosNormalized = vehiclePhotos.map((p) => ({
                ...p,
                description: p.description ?? undefined,
            }));

            // Filtrar los elementos que no están aprobados
            const invalidFaces = facesdriver.filter(
                (item) => item.status !== 'Approved',
            );
            const invalidDocuments = documents.filter(
                (item) => item.status !== 'Approved',
            );
            const invalidPhotos = vehiclePhotosNormalized.filter(
                (item) => item.status !== 'Approved',
            );
            const hasInvalidItems =
                invalidFaces.length > 0 ||
                invalidDocuments.length > 0 ||
                invalidPhotos.length > 0;

            // Si no hay elementos inválidos, actualizar el estado del conductor
            if (!hasInvalidItems) {
                await prisma.driverProfile.update({
                    where: { id: data.id },
                    data: {
                        status: 'Approved',
                    },
                });
                await this.firebaseService.sendNotificationToDevice(tokenFcm, {

                    notification: {
                        title: 'Su solicitud fue aprovada como conductor.',
                        body: '',
                    }, data: {
                        type: "simple"
                    }


                })
            }

            // Retornar JSON con información de elementos no aprobados
            return {
                driverId: driver.id,
                vehicleId,
                invalidFaces,
                invalidDocuments,
                invalidPhotos,
                hasInvalidItems,
            };
        } else if (data.status === 'Rejected') {
            // Actualizar todos los elementos pendientes a Rejected
            await prisma.$transaction([
                prisma.driverFace.updateMany({
                    where: { driverProfileId: driver.id, status: 'Pending' },
                    data: { status: 'Rejected' },
                }),
                prisma.vehicleDocument.updateMany({
                    where: { vehicleId, status: 'Pending' },
                    data: { status: 'Rejected' },
                }),
                prisma.vehiclePhoto.updateMany({
                    where: { vehicleId, status: 'Pending' },
                    data: { status: 'Rejected' },
                }),
            ]);
            await prisma.driverProfile.update({
                where: { id: data.id },
                data: {
                    status: 'Rejected',
                },
            });
            await this.firebaseService.sendNotificationToDevice(tokenFcm, {

                notification: {
                    title: 'Su solicitud fue rechazada como conductor.',
                    body: `${driver.alias}`,
                    imageUrl: 'https://es.vecteezy.com/vectores-gratis/driver'

                }, data: {
                    types: "chat"
                }


            })
            return {
                message:
                    'Todos los elementos pendientes han sido actualizados a Rechazados.',
            };
        }
    }
}
