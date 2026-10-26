import {
    Controller,
    Delete,
    Get,
    Param,
    Put,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserAdminUseCase } from 'src/aplication/use-cases/admin/user/user.admin.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

@ApiTags('Panel - Admin - Users - X')
@Controller('useradmin')
export class UserAdminController {
    constructor(private readonly userAdminUseCase: UserAdminUseCase) { }
    @ApiBearerAuth('access-token')
    @AdminAuthorized('suspend_users')
    @Put("suspend/:id")
    async suspendUser(@CurrentAdmin() admin: any, @Param('id') id: string) {
        return this.userAdminUseCase.suspendUser(admin.id, id);
    }

    @ApiBearerAuth('access-token')
    @AdminAuthorized('delete_users')
    @Delete("delete/:id")
    async deleteUser(@CurrentAdmin() admin: any, @Param('id') id: string) {
        return this.userAdminUseCase.deleteUser(admin.id, id);
    }
}
