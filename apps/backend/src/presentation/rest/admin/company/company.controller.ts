import {
    Body,
    Controller,
    Get,
    Post,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateAppVersionDto } from 'src/aplication/dtos/admin/company/apk.dto';
import { CompanyUseCase } from 'src/aplication/use-cases/admin/company/company.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

@ApiTags('Panel - Admin - Management - System')
@ApiBearerAuth()
@Controller('company')
export class CompanyController {
    constructor(
        private readonly companyUseCase: CompanyUseCase,
    ) { }

    @Post('update/app')
    @ApiBearerAuth('access-token')
    @AdminAuthorized('manage_app_updates')
    @UseInterceptors(
        FileInterceptor('apk', {
            dest: './tmp',
            limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB
        }),
    )
    async uploadFile(
        @CurrentAdmin() admin: any,
        @UploadedFile() apkfile: Express.Multer.File,
        @Body() data: CreateAppVersionDto,
    ) {
        const result = await this.companyUseCase.uploadFile(
            admin.id,
            data,
            apkfile,
        );

        return result;
    }


}
