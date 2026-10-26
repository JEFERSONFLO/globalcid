import {
    HttpException,
    HttpStatus,
    Injectable
} from '@nestjs/common';

import { CreateProvisorDto } from 'src/aplication/dtos/panelbus/facturador-provisor/facturadorprovisor.dto';
import { VoucherDto } from 'src/aplication/dtos/panelbus/facturador-provisor/voucher.dto';
import { prisma } from 'src/lib/prisma';
// implements FacturadorprovisorRepository

@Injectable()
export class PrismaFacturadorprovisorRepository {


    async domain(account: any, data: CreateProvisorDto) {
        const company = await prisma.companyUser.update({
            where: { id: account.id },
            data: {
                company: {
                    update: {
                        domain: `http://${data.subdomain}.test`,
                        facturador_interno: true,
                        key_facturador: process.env.UPDATE_KEY!
                    }
                }
            }
        })

        return { message: `registro correcto del sub-dominio ${data.subdomain}` }
    }


    async validation(account: any) {
        const company = await prisma.companyUser.findUnique({
            where: { id: account.id, company: { facturador_interno: true } },

        })
        if (!company) {
            return { status: true, validation: false }
        }
        return { status: true, validation: true }

    }

    async myApi(account: any) {
        //consulta a la api key y dominio de la empresa para la facturación acorde a su cuenta con validación de permisos
        const company = await prisma.companyUser.findFirst({
            where: { id: account.id, company: { facturador_interno: true } },
            select: {
                company: {
                    select: {
                        domain: true,
                        key_facturador: true
                    }
                }
            }
        })
        const baseurl = `${company?.company.domain}/api/external/`;
        //const baseurlLocal = 'http://localhost/companypa/api/external/';
        const apiKey = company?.company.key_facturador;
        return { baseurl, apiKey };
    }

    async newkey(account: any, key: string) {

        const company = await prisma.companyUser.update({
            where: { id: account.id },
            data: {
                company: {
                    update: {
                        key_facturador: key

                    }
                }
            }
        })
        return true
    }

    async IssueVoucher(
        account: string,
        data: VoucherDto,
    ) {


    }
}