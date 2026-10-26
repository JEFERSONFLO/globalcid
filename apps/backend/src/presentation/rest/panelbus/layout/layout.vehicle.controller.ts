import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiProduces,
    ApiOkResponse,
    ApiCreatedResponse,
    ApiBadRequestResponse,
    ApiBody,
} from '@nestjs/swagger';
import { CreateSvgLayoutDto } from 'src/aplication/dtos/panelbus/layout/layout.svg.dto';

import { LayoutvehicleUseCase } from 'src/aplication/use-cases/panelbus/layout/layout.vehicle.use-case';


@ApiTags('Panel - Bus - Layout')
@ApiProduces('application/json')
@Controller('layout')
export class LayoutVehicleController {
    constructor(
        private readonly layoutUsecase: LayoutvehicleUseCase,
    ) { }

    @Post()
    @ApiOperation({
        summary: 'Crear layout de vehículo',
    })
    @ApiBody({ type: CreateSvgLayoutDto })
    @ApiCreatedResponse({
        description: 'Layout creado correctamente',
        schema: {
            example: {
                id: '2360855e-019b-4e1b-aa6a-bc04f8cd823e',
                key: 'bus-42-asientos',
                createdAt: '2026-01-25T15:32:59.737Z',
            },
        },
    })
    @ApiBadRequestResponse({
        description: 'Datos inválidos',
    })
    async create(
        @Body() body: CreateSvgLayoutDto,
    ) {
        return this.layoutUsecase.create(body);
    }

    @Get()
    @ApiOperation({
        summary: 'Listar layouts de vehículos',
    })
    @ApiOkResponse({
        description: 'Listado de layouts con pisos y asientos',
        schema: {
            example: [
                {
                    id: '2360855e-019b-4e1b-aa6a-bc04f8cd823e',
                    key: 'bus-42-asientos',
                    createdAt: '2026-01-25T15:32:59.737Z',
                    floors: [
                        {
                            id: '82666006-a3c4-44e5-941e-9a2583f353cf',
                            floor: 1,
                            svgKey: 'bus-42-asientos-piso-1',
                            seats: [
                                {
                                    id: '308787fe-86c6-4027-bbab-d84cbf25a4fa',
                                    svgSeatId: 'seat-1',
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    })
    async layout(@Query('type') type: string) {
        return this.layoutUsecase.layout(type);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Obtener layout de vehículo por ID',
        description: 'Retorna un layout específico con sus pisos, SVG y asientos asociados',
    })
    @ApiOkResponse({
        description: 'Layout encontrado correctamente',
        schema: {
            example: {
                id: '2360855e-019b-4e1b-aa6a-bc04f8cd823e',
                key: 'bus-42-asientos',
                name: 'Bus 42 asientos',
                vehicleTypes: 'BUS',
                floors: [
                    {
                        id: '82666006-a3c4-44e5-941e-9a2583f353cf',
                        floor: 1,
                        svgKey: 'bus-42-asientos-piso-1',
                        svgMarkup: '<svg>...</svg>',
                        seats: [
                            {
                                id: '308787fe-86c6-4027-bbab-d84cbf25a4fa',
                                svgSeatId: 'seat-1',
                            },
                        ],
                    },
                ],
            },
        },
    })
    @ApiBadRequestResponse({
        description: 'ID inválido',
    })
    async layoutbyId(@Param('id') id: string) {
        return this.layoutUsecase.layoutbyId(id);
    }

}
