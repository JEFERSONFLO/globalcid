import { forwardRef, Module } from '@nestjs/common';
import { AdminUseCase } from 'src/aplication/use-cases/admin/admin/admin.use-case';
import { EmailModule } from 'src/infrastructure/email/email.module';
import { FileUploadModule } from 'src/infrastructure/file-upload/file-upload.module';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { PrismaAdminRepository } from 'src/infrastructure/persistence/prisma/admin/admin/admin.repository';
import { AdminDashboardModule } from '../dashboard/admin.dashboard.module';
import { AdminController } from './admin.controller';

@Module({
    imports: [FileUploadModule, FileUploadModule, EmailModule, forwardRef(() => AdminDashboardModule),
    ],
    controllers: [AdminController],
    providers: [
        AdminUseCase,
        {
            provide: PrismaAdminRepository,
            useFactory: (fileUploadService: FileUploadService) => {
                return new PrismaAdminRepository(fileUploadService);
            },
            inject: [FileUploadService],
        },
    ],
    exports: [
        PrismaAdminRepository, AdminUseCase
    ],
})
export class AdminAdmModule { }
