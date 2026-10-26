import { PrismaClient }  from 'generated/prisma/client';
import { ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';


export const validateUserActiveAndScore = async (accountId: string) => {
    const user = await prisma.account.findFirst({
        where: { id: accountId },
        select: {
            status: true,
            users: {
                select: {
                    id: true,
                    first_name: true,
                    last_name: true,
                    avatar: true,
                    passengerScore: {
                        select: {
                            currentScore: true,
                        },
                    },
                },
            },
        },
    });

    if (!user) {
        throw new NotFoundException(`No se encontró un usuario con el ID: ${accountId}`);
    }

    if (user.status !== "Active") {
        throw new ForbiddenException("El usuario existe pero no está activo para realizar esta acción.");
    }

    const score = user.users?.[0]?.passengerScore?.[0]?.currentScore;
    if (score === undefined || score === null) {
        throw new BadRequestException("No se pudo determinar el puntaje del usuario.");
    }

    if (score < 40) {
        throw new ForbiddenException(`El usuario tiene un puntaje de ${score}, insuficiente para realizar esta acción (mínimo requerido: 40).`);
    }

    return { message: true, user };
}

export const validateDriverApprovedAndScore = async (driverId: string) => {
    const driver = await prisma.driverProfile.findFirst({
        where: { id: driverId },
        select: {
            id: true,
            status: true,
            user: {
                select: {
                    account_id: true,
                }
            },
            driverScore: {
                select: {
                    currentScore: true,
                },
            },
        },
    });

    if (!driver) {
        throw new NotFoundException(`No se encontró un conductor con el ID: ${driverId}`);
    }

    if (driver.status !== "Approved") {
        throw new ForbiddenException("El conductor existe pero no está aprobado para realizar viajes.");
    }

    const score = driver.driverScore?.currentScore;
    if (score === undefined || score === null) {
        throw new BadRequestException("No se pudo determinar el puntaje del conductor.");
    }

    if (score < 40) {
        throw new ForbiddenException(`El conductor tiene un puntaje de ${score}, insuficiente para realizar viajes (mínimo requerido: 40).`);
    }

    return { message: true, driver };
}
