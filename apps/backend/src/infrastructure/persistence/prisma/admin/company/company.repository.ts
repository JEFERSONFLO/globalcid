import {
    UnauthorizedException,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import {  Role } from 'generated/prisma/client';
import { ICreateAppVersion } from 'src/aplication/interfaces/admin/company/apk.interface';
import { CompanyRepository } from 'src/domain/repositories/admin/company/company.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaCompanyRepository implements CompanyRepository {


    async findAll(query: any): Promise<any> { }

    async uploadFile(adminId: string, data: ICreateAppVersion) {
        const account = await prisma.account.findUnique({
            where: { id: adminId },
        });
        if (!account || account.role !== Role.Adm) {
            throw new ForbiddenException('Only admins can upload app versions.');
        }
        const apk = await prisma.appVersion.create({
            data: {
                platform: data.platform,
                version: data.version,
                buildNumber: data.buildNumber,
                changelog: data.changelog,
                apkUrl: data.apkUrl,
                iosUrl: data.iosUrl,
                webUrl: data.webUrl,
                mandatory: data.mandatory || false,
                uploadedById: adminId,
                companyId: 1,
            },
        });
        return apk;
    }
}
