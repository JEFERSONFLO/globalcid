import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CashDTO } from 'src/aplication/dtos/panelbus/cash-register/cash/cash-create.dto';
import { ChastUpdateDTO } from 'src/aplication/dtos/panelbus/cash-register/cash/cash-update.dto';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaCashRepository {
    async myCashiers(accounId: string) {
        return prisma.cashRegister.findMany({
            where: { isActive: true, userAssignments: { some: { companyUserId: accounId } } },
            select: {
                id: true,
                code: true,
                name: true,
                createdAt: true,
                terminal: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
    }

    async all(accounId: string, page: number, limit: number) {
        const admin = await AccountCompany(accounId);

        const skip = (page - 1) * limit;
        const companyId = admin.company.id;

        const where = {
            terminal: {
                companyTenantId: companyId,
            },
        };

        const [data, total] = await Promise.all([
            prisma.cashRegister.findMany({
                where,
                skip,
                take: limit,
                select: {
                    id: true,
                    name: true,
                    code: true,
                    isActive: true,
                    terminal: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    createdAt: true,
                },
            }),

            prisma.cashRegister.count({
                where,
            }),
        ]);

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

    async create(accounId: string, data: CashDTO) {
        const admin = await AccountCompany(accounId);
        const activeTerminal = await prisma.terminal.findFirst({
            where: { id: data.terminalId, companyTenantId: admin.company.id, status: 'ACTIVE' },
            select: { id: true },
        });
        if (!activeTerminal) throw new NotFoundException('Terminal no encontrada o no activa.');
        return prisma.cashRegister.create({ data });
    }

    async update(id: string, accounId: string, data: ChastUpdateDTO) {
        const admin = await AccountCompany(accounId);
        const cash = await prisma.cashRegister.findFirst({
            where: { id, terminal: { companyTenantId: admin.company.id } },
        });
        if (!cash) {
            throw new NotFoundException('Cajero no encontrado.');
        }
        if (data.terminalId) {
            const activeTerminal = await prisma.terminal.findFirst({
                where: { id: data.terminalId, companyTenantId: admin.company.id, status: 'ACTIVE' },
                select: { id: true },
            });
            if (!activeTerminal) throw new NotFoundException('Terminal no encontrada o no activa.');
        }
        return prisma.cashRegister.update({
            where: { id: cash.id },
            data: {
                ...data,
            },
        });
    }

    async delete(id: string, accounId: string) {
        const admin = await AccountCompany(accounId);
        const cash = await prisma.cashRegister.findFirst({
            where: { id, terminal: { companyTenantId: admin.company.id } },
            select: { id: true, isActive: true },
        });
        if (!cash) {
            throw new NotFoundException('Caja no encontrada en tu empresa.');
        }
        if (cash.isActive) {
            const openShift = await prisma.cashShift.findFirst({
                where: { cashRegisterId: cash.id, status: 'OPEN' },
                select: { id: true },
            });
            if (openShift) {
                throw new ConflictException('Cierra el turno antes de desactivar esta caja.');
            }
        }
        return prisma.cashRegister.update({
            where: { id: cash.id },
            data: { isActive: !cash.isActive },
        });
    }
}
