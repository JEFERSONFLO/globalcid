
import { ForbiddenException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



interface ValidateCreditsParams {
    accountId: string;     // Id de la cuenta
    cost: number;          // Costo que queremos validar
}

interface ValidateCreditsResult {
    hasCredits: boolean;
    creditsLeft: number;
    freeTripsUsed: boolean;
}

export const validateCredits = async ({
    accountId,
    cost,
}: ValidateCreditsParams): Promise<ValidateCreditsResult> => {
    // 1️⃣ Obtener al usuario por accountId
    const user = await prisma.user.findUnique({
        where: { account_id: accountId },
        include: {
            credits: true,
            freeTrips: { where: { used: false } },
        },
    });


    if (!user) {
        throw new ForbiddenException('Usuario no encontrado.');
    }

    // 2️⃣ Revisar viajes gratis
    if (user.freeTrips.length > 0) {
        // Si tiene al menos un viaje gratis disponible
        return {
            hasCredits: true,
            creditsLeft: user.credits[0]?.credits || 0, // créditos actuales
            freeTripsUsed: true,
        };
    }

    // 3️⃣ Revisar créditos
    const currentCredits = user.credits[0]?.credits || 0;

    if (currentCredits < cost) {
        throw new ForbiddenException(
            `No tiene créditos suficientes. Créditos disponibles: ${currentCredits}`,
        );
    }

    // 4️⃣ Retornar resultado
    return {
        hasCredits: true,
        creditsLeft: currentCredits - cost,
        freeTripsUsed: false,
    };
};
