import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AccessUseCase } from 'src/aplication/use-cases/admin/access/access.use-case';

import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';


@ApiTags('Panel - Admin - Permission - Access')
@ApiBearerAuth()
@Controller('admin')
export class AccessAdminController {
    constructor(private readonly accessUseCase: AccessUseCase) { }

    @UseGuards(AdminJwtGuard)
    @Get('my/access')
    async myAccess(@CurrentAdmin() admin: any,) {
        return this.accessUseCase.myAccess(admin.id);
    }

}
