export const UserForReservationSelect = {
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
            freeTrips: {
                where: {
                    used: false,
                    AND: [
                        {
                            OR: [{ validFrom: null }, { validFrom: { lte: new Date() } }],
                        },
                        {
                            OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }],
                        },
                    ],
                },
                select: {
                    id: true,
                    reason: true,
                    validFrom: true,
                    validUntil: true,
                    usedAt: true,
                },
                take: 1, // solo uno disponible
            },
        },
    }
}

