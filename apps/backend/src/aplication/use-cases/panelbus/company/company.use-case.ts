import { Injectable } from "@nestjs/common";
import { UpdateCompanyDto } from "src/aplication/dtos/panelbus/company-tenant/update-company.dto";
import { PrismaPabelBusCompanyRepository } from "src/infrastructure/persistence/prisma/panelbus/company/panel-bus.company.repository";
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import * as path from 'path';
import { AccountCompanyUser } from "src/utils/admin-utils";
@Injectable()
export class PabelBusCompanyUseCase {
    constructor(
        private readonly companyRepository: PrismaPabelBusCompanyRepository,
        private readonly fileUploadService: FileUploadService

    ) { }

    async mycompany(accounId: string) {
        return this.companyRepository.mycompany(accounId);
    }


    async updateMyCompany(accountId: string, dto: UpdateCompanyDto) {
        return this.companyRepository.updateMyCompany(accountId, dto);
    }

    async uploadFile(adminId: string, apkfile: Express.Multer.File) {
        const account = await AccountCompanyUser(adminId);
        const companyId = account.company.id
        if (!apkfile) { console.warn('⚠️ No se recibió archivo APK'); return }

        const url = await this.fileUploadService.uploadGeneric(
            apkfile, {
            mimetypesAllowed: ['image/jpeg', 'image/png', 'image/webp'],
            remotePath: `/Files/companybuses/${companyId}/public/data/avatar`,
            visibility: 'public',
            fileNameGenerator: (file) => `avatar_${companyId}${path.extname(file.originalname)}`,
        }
        )

        const update = await this.companyRepository.uploadFile(companyId,url)
    }
}
