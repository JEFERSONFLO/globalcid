
import { ForbiddenException } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';



/**
 * Valida que la cuenta exista y sea admin
 */
export async function accountValid(adminId: string) {
    const user = await prisma.staffAccount.findUnique({
        where: { id: adminId },
        select: {
            id: true,
        }
    });

    if (!user) {
        throw new ForbiddenException(
            'No tienes permiso para realizar esta acción.',
        );
    }
    return user
}

/**
 * Verifica si el admin tiene un permiso específico activo
 */
export async function hasPermission(
    adminId: string,
    permissionName: string,
): Promise<boolean> {
    const account = await prisma.staffAccount.findFirst({
        where: {
            id: adminId,
            status: 'Active',
            staffUser: {
                staffRole: {
                    isActive: true,
                    permissions: {
                        some: {
                            staffPermission: {
                                key: permissionName,
                            },
                        },
                    },
                },
            },
        },
        select: { id: true },
    });

    return !!account;
}


export async function hasPermissionBus(
    adminId: string,
    permissionName: string,
): Promise<{ allowed: boolean; message: string }> {
    const access = await prisma.companyRole.findFirst({
        where: {
            users: {
                some: {
                    id: adminId,
                    isActive: true,
                },
            },
            permissions: {
                some: {
                    permission: {
                        key: permissionName,
                    },
                },
            },
        },
        select: {
            id: true,
        },
    });

    if (!access) {
        return {
            allowed: false,
            message: `No tiene el permiso '${permissionName}'`,
        };
    }

    return {
        allowed: true,
        message: 'Permiso concedido',
    };
}


/**
 * Valida que la cuenta exista
 */
export async function accountValidUser(adminId: string) {
    const user = await prisma.account.findUnique({
        where: { id: adminId },
        select: {
            id: true,
            users: {
                select: { id: true },
            },
        },
    });

    if (!user) {
        throw new ForbiddenException(
            'No tienes permiso para realizar esta acción.',
        );
    }

    return user;
}

/**
 * Valida que la cuenta exista y sea cuenta alquilada
 */
export async function AccountCompany(adminId: string) {
    const company = await prisma.companyUser.findUnique({
        where: { id: adminId, isActive: true },
        select: {
            id: true,
            email: true,
            role: {
                select: {
                    id: true,
                    name: true
                }
            },
            company: {
                select: {
                    id: true,
                },
            },
        },
    });

    if (!company) {
        throw new ForbiddenException(
            'No tienes permiso para realizar esta acción.',
        );
    }
    return company;
}
/**
 * Valida que la cuenta exista y sea cuenta alquilada
 */
export async function AccountCompanyUser(adminId: string) {
    const company = await prisma.companyUser.findUnique({
        where: { id: adminId },
        select: {
            id: true,
            role: true,
            company: {
                select: {
                    id: true,
                },
            },
        },
    });

    if (!company) {
        throw new ForbiddenException(
            'No tienes permiso para realizar esta acción.',
        );
    }
    return company;
}


/**
 * Valida que la cuenta exista
 */
export async function accountValidPrifleDriver(adminId: string) {
    const user = await prisma.account.findUnique({
        where: { id: adminId },
        select: {
            id: true,
            users: {
                select: {
                    id: true,
                    driverProfile: {
                        select: {
                            id: true
                        }
                    }
                },
            },
        },
    });

    if (!user) {
        throw new ForbiddenException(
            'No tienes permiso para realizar esta acción.',
        );
    }

    return user;
}
