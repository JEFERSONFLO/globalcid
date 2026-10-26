import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import {
    DriverListResult,
    ListDriversQueryDto,
} from 'src/aplication/dtos/admin/driver/list-drivers-query.dto';
import { DriverAdminRepository } from 'src/domain/repositories/admin/driver/driver.admin.repository';
import { prisma } from 'src/lib/prisma';

const DRIVER_LIST_SELECT = {
    id: true,
    index_id: true,
    avatar: true,
    alias: true,
    createdAt: true,
    verifiedAt: true,
    reviewedBy: true,
    status: true,
    user: {
        select: {
            id: true,
            index_id: true,
            first_name: true,
            last_name: true,
            dni: true,
            avatar: true,
            created_at: true,
            is_driver: true,
            account: {
                select: {
                    email: true,
                    phone: true,
                },
            },
        },
    },
    vehicles: {
        select: {
            plate: true,
        },
    },
} satisfies Prisma.DriverProfileSelect;

type DriverListRecord = Prisma.DriverProfileGetPayload<{
    select: typeof DRIVER_LIST_SELECT;
}>;

@Injectable()
export class PrismaDriverAdminRepository implements DriverAdminRepository {
    async findAll(query: ListDriversQueryDto): Promise<DriverListResult> {
        const where = this.buildWhere(query);
        const [drivers, total] = await Promise.all([
            prisma.driverProfile.findMany({
                where,
                select: DRIVER_LIST_SELECT,
                skip: (query.page - 1) * query.limit,
                take: query.limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.driverProfile.count({ where }),
        ]);

        return {
            data: drivers.map(driver => this.toListItem(driver)),
            meta: {
                total,
                page: query.page,
                limit: query.limit,
                lastPage: Math.ceil(total / query.limit),
            },
        };
    }

    async findById(id: string) {
        const driver = await prisma.driverProfile.findUnique({
            where: { id },
            select: {
                id: true,
                index_id: true,
                avatar: true,
                alias: true,
                createdAt: true,
                verifiedAt: true,
                reviewedBy: true,
                status: true,
                user: {
                    select: {
                        id: true,
                        index_id: true,
                        first_name: true,
                        last_name: true,
                        dni: true,
                        avatar: true,
                        created_at: true,
                        is_driver: true,
                        account: {
                            select: {
                                email: true,
                                phone: true,
                            },
                        },
                    },
                },
                faces: {
                    select: {
                        id: true,
                        type: true,
                        url: true,
                        status: true,
                        rejectionReason: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: 'asc' },
                },
                vehicles: {
                    select: {
                        id: true,
                        model: true,
                        brand: true,
                        year: true,
                        plate: true,
                        color: true,
                        documents: {
                            select: {
                                id: true,
                                type: true,
                                number: true,
                                validFrom: true,
                                validUntil: true,
                                fileUrl: true,
                                createdAt: true,
                                rejectionReason: true,
                                status: true,
                            },
                            orderBy: { createdAt: 'asc' },
                        },
                        photos: {
                            select: {
                                id: true,
                                type: true,
                                description: true,
                                createdAt: true,
                                url: true,
                                status: true,
                                rejectionReason: true,
                            },
                            orderBy: { createdAt: 'asc' },
                        },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
        });

        if (!driver) {
            throw new NotFoundException('DRIVER_NOT_FOUND');
        }

        return {
            ...driver,
            alias:
                driver.alias ??
                `${driver.user.first_name} ${driver.user.last_name}`.trim(),
            avatar: driver.avatar ?? driver.user.avatar ?? '',
            createdAt: driver.createdAt.toISOString(),
            verifiedAt: driver.verifiedAt?.toISOString() ?? null,
            user: {
                ...driver.user,
                avatar: driver.user.avatar ?? '',
                created_at: driver.user.created_at?.toISOString() ?? '',
                account: {
                    email: driver.user.account.email,
                    phone: driver.user.account.phone ?? '',
                },
            },
            faces: driver.faces.map(face => ({
                ...face,
                createdAt: face.createdAt.toISOString(),
            })),
            vehicles: driver.vehicles.map(vehicle => ({
                ...vehicle,
                year: vehicle.year ?? 0,
                plate: vehicle.plate ?? '',
                color: vehicle.color ?? '',
                documents: vehicle.documents.map(document => ({
                    ...document,
                    type:
                        document.type === 'PROPERTY_CARD'
                            ? 'PROPERTY'
                            : document.type,
                    number: document.number ?? '',
                    validFrom: document.validFrom ?? '',
                    validUntil: document.validUntil ?? '',
                    fileUrl: document.fileUrl ?? '',
                    createdAt: document.createdAt.toISOString(),
                })),
                photos: vehicle.photos.map(photo => ({
                    ...photo,
                    description: photo.description ?? '',
                    createdAt: photo.createdAt.toISOString(),
                })),
            })),
        };
    }

    private buildWhere(query: ListDriversQueryDto): Prisma.DriverProfileWhereInput {
        const where: Prisma.DriverProfileWhereInput = {};

        if (query.status) {
            where.status = query.status;
        }

        const search = query.search?.trim();
        if (search) {
            where.OR = [
                { alias: { contains: search, mode: 'insensitive' } },
                {
                    user: {
                        is: {
                            first_name: { contains: search, mode: 'insensitive' },
                        },
                    },
                },
                {
                    user: {
                        is: {
                            last_name: { contains: search, mode: 'insensitive' },
                        },
                    },
                },
                {
                    user: {
                        is: {
                            account: {
                                is: {
                                    email: { contains: search, mode: 'insensitive' },
                                },
                            },
                        },
                    },
                },
                {
                    vehicles: {
                        some: {
                            plate: { contains: search, mode: 'insensitive' },
                        },
                    },
                },
            ];
        }

        return where;
    }

    private toListItem(driver: DriverListRecord) {
        return {
            ...driver,
            alias:
                driver.alias ??
                `${driver.user.first_name} ${driver.user.last_name}`.trim(),
            avatar: driver.avatar ?? driver.user.avatar,
            createdAt: driver.createdAt.toISOString(),
            verifiedAt: driver.verifiedAt?.toISOString() ?? null,
            vehicles: driver.vehicles.map(vehicle => ({
                plate: vehicle.plate ?? '',
            })),
            user: {
                ...driver.user,
                created_at: driver.user.created_at?.toISOString() ?? null,
                account: {
                    email: driver.user.account.email,
                    phone: driver.user.account.phone,
                },
            },
        };
    }
}
