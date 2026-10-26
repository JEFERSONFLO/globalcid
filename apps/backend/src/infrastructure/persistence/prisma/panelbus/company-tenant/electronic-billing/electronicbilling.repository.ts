import { Injectable } from '@nestjs/common';

import { CreateElectronicBillingDto } from 'src/aplication/dtos/panelbus/company-tenant/electronic-billing/electronic-billing.dto';
import { ElectronicbillingRepository } from 'src/domain/repositories/panelbus/company-tenant/electronic-billing/electronicbilling.repository';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';
import { decryptText, encryptText } from 'src/utils/crypto.util';

@Injectable()
export class PrismaElectronicbillingRepository
    implements ElectronicbillingRepository {


    async billingSetup(
        adminId: string,
        data: CreateElectronicBillingDto,
    ): Promise<any> {
        // 1. Obtener empresa del admin
        const admin = await AccountCompany(adminId);
        const companyId = admin.company.id;

        // Encriptar token antes de almacenar
        const encryptedToken = encryptText(data.apiToken);

        // 2. Verificar si ya existe configuración previa
        const existing = await prisma.companyElectronicBilling.findUnique({
            where: { companyId },
        });

        // 3. Si existe → actualizar
        if (existing) {
            const updated = await prisma.companyElectronicBilling.update({
                where: { companyId },
                data: {
                    provider: data.provider,
                    apiUrl: data.apiUrl,
                    apiToken: encryptedToken, // token encriptado
                    mode: data.mode,
                    defaultSerieFactura: data.defaultSerieFactura,
                    defaultSerieBoleta: data.defaultSerieBoleta,
                },
            });

            return {
                message: 'Configuración de facturación actualizada correctamente',
                billing: updated,
            };
        }

        // 4. Si no existe → crear nueva
        const created = await prisma.companyElectronicBilling.create({
            data: {
                companyId,
                provider: data.provider,
                apiUrl: data.apiUrl,
                apiToken: encryptedToken, // token encriptado
                mode: data.mode,
                defaultSerieFactura: data.defaultSerieFactura,
                defaultSerieBoleta: data.defaultSerieBoleta,
            },
        });

        return {
            message: 'Configuración de facturación creada con éxito',
            billing: created,
        };
    }




    async getBillingInfo(adminId: string): Promise<any> {
        const admin = await AccountCompany(adminId);
        const companyId = admin.company.id;

        const billing = await prisma.companyElectronicBilling.findUnique({
            where: { companyId },
        });

        if (!billing) {
            return {
                configured: false,
                message: 'La empresa aún no tiene configuración de facturación',
            };
        }

        const decryptedToken = decryptText(billing.apiToken);
        const maskedToken =
            decryptedToken.length > 6
                ? decryptedToken.slice(0, 3) + '***' + decryptedToken.slice(-3)
                : '***TOKEN***';

        return {
            configured: true,
            provider: billing.provider,
            mode: billing.mode,
            apiUrl: billing.apiUrl,
            defaultSerieFactura: billing.defaultSerieFactura,
            defaultSerieBoleta: billing.defaultSerieBoleta,
            tokenPreview: maskedToken,
            updatedAt: billing.updatedAt,
            createdAt: billing.createdAt,
        };
    }







}
