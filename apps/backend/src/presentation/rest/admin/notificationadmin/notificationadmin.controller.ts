import { Controller, Get, Param, UseGuards, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import { NotificationAdminUseCase } from 'src/aplication/use-cases/admin/notificationAdmin/notificationAdmin.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

@ApiTags('Panel - Admin - Notification')
@ApiBearerAuth()
@Controller('notificationAdmin')
export class NotificationAdminController {
    constructor(
        private readonly notificationAdminUseCase: NotificationAdminUseCase,
    ) { }
    @ApiBearerAuth('access-token')
    @AdminAuthorized('view_notifications')
    @Get('/all')
    async findAll() {
        return this.notificationAdminUseCase.execute();
    }
    @ApiBearerAuth('access-token')
    @AdminAuthorized('manage_notifications')
    @ApiParam({ name: 'id', type: String, description: 'ID de la notificación' })
    @Post('/read/:id')
    async read(@Param('id') id: string, @CurrentAdmin() admin: any) {
        return this.notificationAdminUseCase.read(admin.id, id);
    }
}
