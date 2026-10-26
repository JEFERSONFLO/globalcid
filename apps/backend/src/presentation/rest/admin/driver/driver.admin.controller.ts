import {
    Controller,
    Get,
    Param,
    ParseUUIDPipe,
    Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ListDriversQueryDto } from 'src/aplication/dtos/admin/driver/list-drivers-query.dto';
import { DriverAdminUseCase } from 'src/aplication/use-cases/admin/driver/driver.admin.use-case';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';
@ApiBearerAuth()
@ApiTags('Panel - Admin - Driver - X')
@Controller('driver/admin')
export class DriverAdminController {
    constructor(private readonly driverAdminUseCase: DriverAdminUseCase) { }
    @ApiBearerAuth('access-token')
    @AdminAuthorized('view_drivers')
    @Get('all')
    async findAll(@Query() query: ListDriversQueryDto) {
        return this.driverAdminUseCase.findAll(query)
    }

    @ApiBearerAuth('access-token')
    @AdminAuthorized('view_drivers')
    @Get(':id/details')
    async findById(@Param('id', ParseUUIDPipe) id: string) {
        return this.driverAdminUseCase.findById(id)
    }
}
