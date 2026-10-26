import { BadRequestException, Injectable } from '@nestjs/common';
import {
    ChangePassword,
    UpdateUserDto,
} from 'src/aplication/dtos/CompanyTenant/users/users.dto';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { PrismaUsersRepository } from 'src/infrastructure/persistence/prisma/panelbus/company-tenant/users/users.repository';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class UsersUseCase {
    constructor(
        private readonly UsersRepository: PrismaUsersRepository,
        private readonly fileUploadService: FileUploadService,
    ) { }

    async me(adminId: string): Promise<any> {
        return this.UsersRepository.me(adminId);
    }

    async update_me(adminId: string, data: UpdateUserDto) {
        return this.UsersRepository.update_me(adminId, data);
    }

    async resetPassword(adminId: string) {
        return this.UsersRepository.resetPassword(adminId);
    }

    async validationsPassword(adminId: string, data: ChangePassword) {
        return this.UsersRepository.validationsPassword(adminId, data);
    }

    async updateAvatar(adminId: string, file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No se envió ningún archivo');
        }
        const account = AccountCompany(adminId)
        const companyId = (await account).company.id
        // Subir archivo y obtener URL pública
        const urlPublica = await this.fileUploadService.uploadGeneric(file, {
            mimetypesAllowed: ['image/jpeg', 'image/png'],
            remotePath: `/Files/Company/${companyId}/${adminId}/avatar/`,
            visibility: 'public',
            fileNameGenerator: (file) =>
                `${adminId}-${Date.now()}-${file.originalname}`,
        });


        return this.UsersRepository.updateAvatar(adminId, urlPublica);
    }
}
