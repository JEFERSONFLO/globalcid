import { Injectable } from '@nestjs/common';
import { ICreateAppVersion } from 'src/aplication/interfaces/admin/company/apk.interface';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { FirebaseService } from 'src/infrastructure/firebase/firebase.service';
import { PrismaCompanyRepository } from 'src/infrastructure/persistence/prisma/admin/company/company.repository';
@Injectable()
export class CompanyUseCase {
    constructor(
        private readonly CompanyRepository: PrismaCompanyRepository,
        private readonly firebaseService: FirebaseService,
        private readonly fileUploadService: FileUploadService,
    ) { }

    async execute(): Promise<any> {
        // Validate credentials
        return;
    }

    async uploadFile(
        adminId: string,
        data: ICreateAppVersion,
        apkfile?: Express.Multer.File,
    ) {
        if (apkfile) {
            data.apkUrl = await this.fileUploadService.uploadGeneric(apkfile, {
                mimetypesAllowed: [
                    'application/vnd.android.package-archive',
                    'application/octet-stream',
                    'application/x-java-archive',
                    'application/zip',
                ],
                remotePath: '/comapny/Apk/',
                visibility: 'public',
                fileNameGenerator: (file) => {
                    const baseName = data.apkFileName
                        ? data.apkFileName.replace(/\.apk$/i, '')
                        : (file.originalname || file.filename || 'app').replace(/\.apk$/i, '');
                    return `${baseName}-${data.version}.apk`;
                },
            });
        }

        const appVersion = await this.CompanyRepository.uploadFile(adminId, data);

        const notificacion = await this.firebaseService.sendNotificationToTopic('updateApk', {
            notification: {
                title: 'Nueva actualización 🚀',
                body: `Ya puedes descargar la versión ${appVersion.version}`,
            },
            data: {
                type: "updateApk",
                link: `com.fflorescuba.appreservas://UpdateScreen?version=${appVersion.version}&apkUrl=${appVersion.apkUrl || ''}`,  
                version: appVersion.version,
                apkUrl: appVersion.apkUrl || '',
            },
        });

        console.log('📩 Notificación enviada de actualización', notificacion);

        return appVersion;
    }

}
