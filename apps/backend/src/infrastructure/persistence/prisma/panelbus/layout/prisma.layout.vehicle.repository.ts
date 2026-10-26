import { Injectable } from "@nestjs/common";
import { CreateSvgLayoutDto } from "src/aplication/dtos/panelbus/layout/layout.svg.dto";
import { prisma } from "src/lib/prisma";

@Injectable()
export class LayoutVehiclePrismaRepository {


    async layout(vehicleTypes?: string) {
        const layouts = await prisma.svgLayout.findMany({
            where: vehicleTypes
                ? {
                    vehicleTypes: {
                        equals: vehicleTypes
                    }
                }
                : undefined,
            select: {
                id: true,
                key: true,
                name: true,
                description: true,
                floor: true,
                vehicleTypes: true,
                createdAt: true,
                floors: {
                    select: {
                        id: true,
                        layoutId: true,
                        floor: true,
                        svgMarkup: true,
                        seats: {
                            select: {
                                id: true,
                                svgSeatId: true,
                                label: true,
                            }
                        }

                    }
                }
            }
        })

        return layouts
    }

    async create(data: CreateSvgLayoutDto) {
        const created = await prisma.svgLayout.create({
            data: {
                key: data.key,
                name: data.name,
                description: data.description,
                seats: data.seats,
                vehicleTypes: data.vehicleTypes,
                floor: data.floor,
                floors: {
                    create: data.floors.map((floor) => ({
                        floor: floor.floor,
                        svgKey: floor.svgKey,
                        viewBox: '0 0 100 100',
                        seats: {
                            create: floor.seats.map((seat) => ({
                                svgSeatId: seat.svgSeatId,

                            })),
                        },
                    })),
                },
            },
            select: {
                id: true,
                key: true,
                createdAt: true,
            },
        });

        return created;
    }


    async layoutbyId(id: string) {

        const layout = prisma.bus.findUnique({
            where: { id },
            select: {
                id: true,
                svgLayout: {
                    select: {
                        id: true,
                        key: true,
                        name: true,
                        seats: true,
                        vehicleTypes: true,
                        floor: true,
                        floors: {
                            select: {
                                id: true,
                                svgKey: true,
                                floor: true,
                                svgMarkup: true,
                                seats: {
                                    select: {
                                        id: true,
                                        floorId: true,
                                        svgSeatId: true,
                                    }
                                }

                            }
                        }
                    }
                },
                seats: {
                    select: {
                        id: true,
                        busId: true,
                        name: true,
                        svgSeatId: true,
                        operationalStatus: true,
                        bookingStatus: true,
                    }
                }

            }
        })
        return layout
    }
}