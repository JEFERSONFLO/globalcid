import { ForbiddenException } from '@nestjs/common';
import {  TripMode }  from 'generated/prisma/client';
import { prisma } from 'src/lib/prisma';



export async function routetypeValid(id: string, type: TripMode) {
    const route = await prisma.route.findFirst({
        where: {
            id,
            OR: [{ tripMode: type }, { tripMode: 'BOTH' }, { allowBoth: true }],
        },
        select: {
            allowBoth: true,
        },
    });
    if (!route) {
        throw new ForbiddenException(
            'No tienes permiso para registrar con esta ruta.',
        );
    }
}
