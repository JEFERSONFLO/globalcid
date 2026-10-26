import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ClientDTO } from 'src/aplication/dtos/panelbus/cash-register/clients/client.create.dto';
import { UpdateClientDTO } from 'src/aplication/dtos/panelbus/cash-register/clients/client.update.dto';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaClientsRepository {
    async clientAll(adminId: string, page: number, limit: number) {
        const admin = await AccountCompany(adminId);

        const skip = (page - 1) * limit;

        const [data, total] = await Promise.all([
            prisma.client.findMany({
                where: { companyTenantId: admin.company.id },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    documentType: true,
                    documentNumber: true,
                    address: true,
                    email: true,
                    phone: true,
                    status: true,
                    createdAt: true,
                },
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            }),
            prisma.client.count({
                where: { companyTenantId: admin.company.id },
            }),
        ])

        return {
            data,
            meta: {
                total,
                page,
                limit,
                lastPage: Math.ceil(total / limit),
            },
        };
    }

    async create(accountId: string, data: ClientDTO) {
        const account = await AccountCompany(accountId);
        const email = data.email;
        const validateEmail = await prisma.client.findFirst({
            where: { email: email },
        });
        if (validateEmail) {
            console.log("email duplicado")
            throw new BadRequestException('El email ya fue registrado.');
        }
        const validateDni = await prisma.client.findFirst({
            where: { documentNumber: data.documentNumber },
        });
        if (validateDni) {
            console.log("dni duplicado")
            throw new BadRequestException('El documento de identidad ya fue registrado.');
        }

        return prisma.client.create({
            data: {
                ...data,
                companyTenantId: account.company.id,
            },
        });
    }
    async update(id: string, accountId: string, data: UpdateClientDTO) {
        const client = await prisma.client.findUnique({
            where: { id },
            select: { status: true },
        });
        if (!client) {
            throw new NotFoundException('Cliente no encontrado');
        }
        return prisma.client.update({
            where: { id },
            data: {
                ...data,
            },
        });
    }
    async delete(id: string, accountId: string) {
        const client = await prisma.client.findUnique({
            where: { id },
            select: { status: true },
        });

        if (!client) {
            throw new NotFoundException('Cliente no encontrado');
        }

        if (client.status === 'Active') {
            return prisma.client.update({
                where: { id },
                data: { status: 'Inactive' },
            });
        }

        if (client.status === 'Inactive') {
            return prisma.client.update({
                where: { id },
                data: { status: 'Active' },
            });
        }

        return;
    }

    async datacards(accountId: string) {
        const [total, active, inactive] = await Promise.all([
            prisma.client.count({}),
            prisma.client.count({
                where: {
                    status: 'Active',
                },
            }),
            prisma.client.count({
                where: {
                    status: 'Inactive',
                },
            }),
        ]);

        return {
            total,
            active,
            inactive,
        };
    }
}
