import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateBusPanelPlanDto, UpdateBusPanelPlanDto } from 'src/aplication/dtos/admin/bus-subscriptions-panel/bus-panel-plan.dto';
import { CreateFeaturesDto } from 'src/aplication/dtos/admin/bus-subscriptions-panel/features.dto';
import { BusSubscriptionsPanelUseCase } from 'src/aplication/use-cases/admin/bussubscriptionspanel/BusSubscriptionsPanel.use-case';
import { CurrentAdmin } from 'src/common/decorators/current-admin.decorator';
import { AdminJwtGuard } from 'src/presentation/rest/common/guards/admin/admin.guard';
import { AdminAuthorized } from 'src/presentation/rest/common/decorators/admin/require-permission.decorator';

@ApiTags('Panel - Admin - Plans - Bus')
@ApiBearerAuth()
@Controller('BusSubscriptionsPanel')
export class BusSubscriptionsPanelController {
    constructor(
        private readonly busSubscriptionsPanelUseCase: BusSubscriptionsPanelUseCase,
    ) { }

    @AdminAuthorized('view_subscriptions')
    @Get('plans/buses/all')
    async findAllPlanBuses() {
        return this.busSubscriptionsPanelUseCase.findAllPlanBuses();
    }

    @AdminAuthorized('view_subscriptions')
    @Get('features/all')
    async findAllFeatures(@CurrentAdmin() admin: any) {
        return this.busSubscriptionsPanelUseCase.findAllFeatures(admin.id);
    }
    @AdminAuthorized('manage_subscriptions')
    @Post('features/create')
    async createFeatures(
        @CurrentAdmin() admin: any,
        @Body() dto: CreateFeaturesDto,
    ) {
        return this.busSubscriptionsPanelUseCase.createFeatures(
            admin.id,
            dto.features,
        );
    }

    @AdminAuthorized('manage_subscriptions')
    @Post('buspanelplan/create')
    async createbuspanelplan(
        @CurrentAdmin() admin: any,
        @Body() dto: CreateBusPanelPlanDto,
    ) {
        return this.busSubscriptionsPanelUseCase.createbuspanelplan(admin.id, dto);
    }

    /* @Post('create')
    async create(@Body() data: SubscriptionPlanBusesDto) {
        const res = await this.busSubscriptionsPanelUseCase.createPreapproval(data);
        return { init_point: res.init_point, message: res.message };
    } */

    /*   @Post('webhook')
      async webhook(@Body() subscriptionData: any) {
          // Log completo para ver lo que llega
          console.log(
              '📩 Webhook recibido:',
              JSON.stringify(subscriptionData, null, 2),
          );
  
          // Llamada a tu UseCase que maneja suscripciones
          await this.busSubscriptionsPanelUseCase.handleWebhook(subscriptionData);
          console.log('Webhook recibido suscripcion:', subscriptionData);
          return { status: 'ok' };
      } */

    /* CompanyMPAccount */

    @AdminAuthorized('manage_subscriptions')
    @Patch('buspanelplan/:id/update')
    async updateBusPanelPlan(
        @CurrentAdmin() admin: any,
        @Param('id') id: string,
        @Body() dto: UpdateBusPanelPlanDto,
    ) {
        return this.busSubscriptionsPanelUseCase.updateBusPanelPlan(admin.id, id, dto);
    }

    @AdminAuthorized('manage_subscriptions')
    @Delete('buspanelplan/:id')
    async deleteBusPanelPlan(
        @CurrentAdmin() admin: any,
        @Param('id') id: string,
    ) {
        return this.busSubscriptionsPanelUseCase.deleteBusPanelPlan(admin.id, id);
    }


}
