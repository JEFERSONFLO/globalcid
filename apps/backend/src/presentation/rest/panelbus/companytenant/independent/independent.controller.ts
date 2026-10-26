import {
    Body,
    Controller,
    Get,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IndependentReservationDto } from 'src/aplication/dtos/CompanyTenant/independent/independent.use-case';
import { IndependentUseCase } from 'src/aplication/use-cases/panelbus/CompanyTenant/independent/independent.use-case';

import { CurrentAccount } from 'src/common/decorators/current-account.decorator';
import { JwtGuard } from 'src/presentation/rest/common/guards/app/jwt.guard';
@ApiTags('Panel - Bus - SN TYPE 2')
@Controller('independent')
export class IndependentController {
    constructor(private readonly independentUseCase: IndependentUseCase) { }

    @Get()
    async findAll() {
        return 'Independent'
    }

    @ApiBearerAuth('access-token')
    @UseGuards(JwtGuard)
    @Post('reservation/company')
    async reservationcompany(
        @CurrentAccount() accountId: any,
        @Body() data: IndependentReservationDto,
    ) {
        return this.independentUseCase.reservationcompanyIndependent(accountId.id, data);
    }
}