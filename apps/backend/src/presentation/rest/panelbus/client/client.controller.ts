import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    UseGuards,
} from "@nestjs/common"
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiParam,
    ApiResponse,
    ApiTags,
} from "@nestjs/swagger"
import { ClientDTO } from 'src/aplication/dtos/panelbus/cash-register/clients/client.create.dto';
import { UpdateClientDTO } from 'src/aplication/dtos/panelbus/cash-register/clients/client.update.dto';
import { ClientsUseCase } from "src/aplication/use-cases/panelbus/CashRegister/Clients/Client.use-case"

import { CurrentAdminCompany } from "src/common/decorators/current-admin-company.decorator"
import { AdmincompanyTenantJwtGuard } from "src/presentation/rest/common/guards/pabelbus/admin.companytenant.guard"

@ApiTags('Panel - Bus - Client')
@ApiBearerAuth()
@Controller("clients")
export class ClientsController {
    constructor(private readonly clientusecase: ClientsUseCase) { }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get("all")
    @ApiOperation({
        summary: "Listar clientes",
        description: "Obtiene la lista de clientes registrados para la empresa actual.",
    })
    @ApiResponse({
        status: 200,
        description: "Listado de clientes obtenido correctamente",
    })
    async clientAll(
        @CurrentAdminCompany() admin: any,
        @Query('page') page = '1',
        @Query('limit') limit = '10'

    ) {
        return this.clientusecase.clientAll(admin.id, Number(page),
      Number(limit))
    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Post("create")
    @ApiOperation({
        summary: "Crear cliente",
        description: "Registra un nuevo cliente asociado a la empresa y a la caja que lo creó.",
    })
    @ApiBody({ type: ClientDTO })
    @ApiResponse({
        status: 201,
        description: "Cliente creado correctamente",
    })
    async create(
        @CurrentAdminCompany() account: any,
        @Body() data: ClientDTO,
    ) {
        return this.clientusecase.create(account.id, data)
    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Put("update/:id")
    @ApiOperation({
        summary: "Actualizar cliente",
        description: "Actualiza la información de un cliente existente.",
    })
    @ApiParam({
        name: "id",
        description: "ID del cliente",
        example: "550e8400-e29b-41d4-a716-446655440000",
    })
    @ApiBody({ type: UpdateClientDTO })
    @ApiResponse({
        status: 200,
        description: "Cliente actualizado correctamente",
    })
    async update(
        @Param("id") id: string,
        @CurrentAdminCompany() account: any,
        @Body() data: UpdateClientDTO,
    ) {
        return this.clientusecase.update(id, account.id, data)
    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Delete("delete/:id")
    @ApiOperation({
        summary: "Eliminar cliente",
        description: "Elimina un cliente de forma lógica.",
    })
    @ApiParam({
        name: "id",
        description: "ID del cliente",
        example: "550e8400-e29b-41d4-a716-446655440000",
    })
    @ApiResponse({
        status: 200,
        description: "Cliente eliminado correctamente",
    })
    async delete(
        @Param("id") id: string,
        @CurrentAdminCompany() account: any,
    ) {
        return this.clientusecase.delete(id, account.id)
    }

    @UseGuards(AdmincompanyTenantJwtGuard)
    @Get('data/cards')
    async datacards(@CurrentAdminCompany() account: any) {
        return this.clientusecase.datacards(account.id)
    }



}
