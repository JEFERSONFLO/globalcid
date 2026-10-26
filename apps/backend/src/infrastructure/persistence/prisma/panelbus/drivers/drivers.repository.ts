import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
    CreateChoferDto,
    UpdateChoferDto,
} from 'src/aplication/dtos/panelbus/company-tenant/chofer/chofer.dto';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaDriverPanelBusRepository {
    async choferall(adminId: string) {
        const admin = await AccountCompany(adminId);
        const choferes = await prisma.chofer.findMany({
            select: {
                id: true,
                name: true,
                licencia: true,
                isActiver:true,
                telefono: true,
                createdAt: true,
                bus: {
                    select: {
                        plate: true,
                    },
                },
            },
        });
        return choferes;
    }

    async choferCreate(adminId: string, data: CreateChoferDto) {
        const admin = await AccountCompany(adminId);

        const chofer = await prisma.chofer.create({
            data: {
                ...data,
            },
        });
        return chofer;
    }

    async choferUpdate(adminId: string, data: UpdateChoferDto, idChofer: string) {
        const admin = await AccountCompany(adminId);
        if (!idChofer) {
            throw new BadRequestException('Chofer ID es requerido');
        }
        const update = await prisma.chofer.update({
            where: { id: idChofer! },
            data: {
                name: data.name,
                licencia: data.licencia,
                telefono: data.telefono,
            },
        });
        return update;
    }

    async choferDelete(adminId: string, idChofer: string) {
        const admin = await AccountCompany(adminId);

        const chofer = await prisma.chofer.findUnique({
            where: { id: idChofer },
            select: {
                id: true,
                isActiver: true,
            },
        });

        if (!chofer) {
            throw new BadRequestException('Administrador no encontrado');
        }

        const updatedChofer = await prisma.chofer.update({
            where: { id: idChofer },
            data: {
                isActiver: !chofer.isActiver,
            },
        });
        return {
            success: true,
            message: updatedChofer.isActiver
                ? 'Chofer activado correctamente'
                : 'Chofer desactivado correctamente',
        };
    }
}
