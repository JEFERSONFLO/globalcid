import { Injectable } from "@nestjs/common";
import { UpdateCompanyDto } from "src/aplication/dtos/panelbus/company-tenant/update-company.dto";
import { prisma } from "src/lib/prisma";
import { AccountCompanyUser } from "src/utils/admin-utils";

@Injectable()
export class PrismaPabelBusCompanyRepository {




    async mycompany(accounId: string) {
        const account = await AccountCompanyUser(accounId);
        const company = await prisma.companyUser.findMany({
            where: { companyId: account.company.id },
            select: {
                company: {
                    select: {
                        name: true,
                        ruc: true,
                        address: true,
                        phone: true,
                        email: true,
                        status: true,
                        createdAt: true,
                        updatedAt: true,
                        type: true,
                        publicData: {
                            select: {
                                logoUrl: true,
                                website: true,
                                description: true,
                                createdAt: true,
                                updatedAt: true,
                            },
                        },
                    },
                },
            },
        });
        return company[0].company;
    }

    async updateMyCompany(accountId: string, dto: UpdateCompanyDto) {
        const account = await AccountCompanyUser(accountId);

        return prisma.companyTenant.update({
            where: { id: account.company.id },
            data: {
                name: dto.name,
                ruc: dto.ruc,
                address: dto.address,
                phone: dto.phone,
                email: dto.email,
                publicData: {
                    upsert: {
                        update: {
                            website: dto.website,
                            description: dto.description,
                        },
                        create: {
                            website: dto.website!,
                            description: dto.description!,
                        },
                    },
                },
            },
        });
    }


    async uploadFile(companyId: string, url: string) {
        await prisma.companyPublicData.update({
            where: {
                companyId,
            },
            data: {
                logoUrl: url,
            },
        });

        return {
            success: true,
            message: 'Logo actualizado correctamente.',
        };
    }
}