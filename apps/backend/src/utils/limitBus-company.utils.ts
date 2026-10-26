
import { ForbiddenException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



export async function validMaxBus(companyId: string) {
    // Obtener los datos de la suscripción
    const subscription = await prisma.subscriptionPayment.findFirst({
        where: { companyTenantId: companyId },
        select: {
            plan: {
                select: {
                    maxVehicles: true,
                    unlimitedVehicles: true,
                },
            },
        },
    });

    if (!subscription) {
        throw new ForbiddenException('No se encontró una suscripción para esta empresa');
    }

    const { maxVehicles, unlimitedVehicles } = subscription.plan;

    // Si tiene vehículos ilimitados, siempre permitir
    if (unlimitedVehicles) {
        return true;
    }

    // Contar cuántos vehículos tiene la empresa
    const currentVehicles = await prisma.bus.count({
        where: { companyId },
    });

    // Comparar con el máximo permitido
    if (currentVehicles >= maxVehicles!) {
        throw new ForbiddenException(
            `Has alcanzado el número máximo de vehículos (${maxVehicles}) permitido para tu suscripción`
        );
    }

    // Si no ha llegado al límite, permitir
    return true;
}
