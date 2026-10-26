import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BusStatus } from 'generated/prisma/enums';
import { CreateBusDto, CreateBusServiceDto, EditBusDto } from 'src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';
import { validMaxBus } from 'src/utils/limitBus-company.utils';
import { routetypeValid } from 'src/utils/type-route.utils';

@Injectable()
export class PrismaBusesRepository {
  async listBuses(adminId: string, page: number, limit: number, routeId?: string) {
    const admin = await AccountCompany(adminId);

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      prisma.bus.findMany({
        where: { companyId: admin.company.id, routeId: routeId ?? undefined },
        select: {
          id: true,
          plate: true,
          name: true,
          model: true,
          type: true,
          seatsTotal: true,
          status: true,
          route: {
            select: {
              id: true,
              name: true,
            },
          },
          services: {
            select: {
              id: true,
              service: {
                select: {
                  name: true,
                  icon: true,
                },
              },
            },
          },
          availabilities: {
            select: {
              id: true,
              available: true,
              departureTime: true,
              startDate: true,
              endDate: true,
              durationMinutes: true,
              arrivalTime: true,
              price: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.bus.count({
        where: { companyId: admin.company.id, routeId: routeId ?? undefined },
      }),
    ]);

    // Mapear los servicios para que coincidan con BusService
    const formattedBuses = data.map(bus => ({
      ...bus,
      services: bus.services.map(s => ({
        id: s.id,
        name: s.service.name,
        icono: s.service.icon,
      })),
    }));

    return {
      data: formattedBuses,
      meta: {
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }

  /** Un viaje programado o una reserva vigente impiden retirar el bus de servicio. */
  private async assertNoFutureOperations(busId: string, companyId: string) {
    const future = await prisma.busAvailability.findFirst({
      where: {
        busId,
        companyTenantId: companyId,
        endDate: { gte: new Date() },
        OR: [
          { status: true },
          {
            reservations: {
              some: {
                status: { in: ['PENDING', 'ACCEPTED'] },
                used: { in: ['ACTIVE', 'UNUSED'] },
              },
            },
          },
        ],
      },
      select: { id: true },
    });
    if (future) {
      throw new ConflictException('El bus tiene viajes futuros o reservas vigentes. Resuelvelos antes de cambiar su estado o ruta.');
    }
  }

  private async requireActiveReservedRoute(routeId: string) {
    await routetypeValid(routeId, 'RESERVED');
    const active = await prisma.route.findFirst({
      where: { id: routeId, active: true },
      select: { id: true },
    });
    if (!active) throw new ForbiddenException('La ruta seleccionada no esta activa.');
  }

  async createBus(adminId: string, data: CreateBusDto) {
    const admin = await AccountCompany(adminId);
    const companyId = admin.company.id;

    await validMaxBus(companyId);
    await this.requireActiveReservedRoute(data.routeId);

    return prisma.$transaction(async tx => {
      // Los nombres personalizados no representan el inventario completo de asientos.
      // La fuente de verdad es el conjunto de SvgSeat del layout seleccionado.
      const layout = await tx.svgLayout.findUnique({
        where: { id: data.svgLayoutId },
        select: {
          floors: {
            select: {
              floor: true,
              seats: { select: { id: true, svgSeatId: true, label: true } },
            },
          },
        },
      });
      if (!layout) {
        throw new NotFoundException('El layout seleccionado no existe.');
      }
      if (!Number.isInteger(data.floors) || data.floors < 1 || layout.floors.length !== data.floors) {
        throw new BadRequestException('El numero de pisos no coincide con el layout SVG.');
      }
      const svgSeats = layout.floors.flatMap(floor =>
        floor.seats.map(seat => ({ ...seat, floorNumber: floor.floor })),
      );
      if (!Number.isInteger(data.seatsTotal) || data.seatsTotal < 1 || svgSeats.length !== data.seatsTotal) {
        throw new BadRequestException(
          `El layout tiene ${svgSeats.length} asientos y la capacidad indicada es ${data.seatsTotal}.`,
        );
      }
      const layoutSeatIds = new Set(svgSeats.map(seat => seat.id));
      if (layoutSeatIds.size !== svgSeats.length) {
        throw new BadRequestException('El layout contiene asientos duplicados.');
      }
      const names = new Map<string, string>();
      for (const assignment of data.seatAssignments ?? []) {
        if (!layoutSeatIds.has(assignment.seatSvgId)) {
          throw new BadRequestException('Un asiento personalizado no pertenece al layout seleccionado.');
        }
        if (names.has(assignment.seatSvgId)) {
          throw new BadRequestException('Hay asignaciones duplicadas para un mismo asiento.');
        }
        const name = assignment.name?.trim();
        if (!name) {
          throw new BadRequestException('El nombre personalizado de un asiento no puede estar vacio.');
        }
        names.set(assignment.seatSvgId, name);
      }

      const bus = await tx.bus.create({
        data: {
          companyId,
          name: data.brand,
          model: data.model,
          plate: data.plate,
          floors: data.floors,
          seatsTotal: data.seatsTotal,
          routeId: data.routeId,
          allowPackages: data.allowPackages ?? false,
          /* CAPACIDAD TOTAL DEL VEHÍCULO */
          cargoMaxWeight: data.cargoMaxWeight,
          cargoMaxLength: data.cargoMaxLength,
          cargoMaxWidth: data.cargoMaxWidth,
          cargoMaxHeight: data.cargoMaxHeight,
          /* LÍMITES POR PAQUETE */
          packageMaxWeight: data.packageMaxWeight,
          packageMaxLength: data.packageMaxLength,
          packageMaxWidth: data.packageMaxWidth,
          packageMaxHeight: data.packageMaxHeight,

          type: data.type,
          typeVehicle: data.vehicleType,
          svgLayoutId: data.svgLayoutId,
        },
      });

      // Todos los asientos SVG generan BusSeat aunque no tengan nombre personalizado.
      await tx.busSeat.createMany({
        data: svgSeats.map(seat => ({
          busId: bus.id,
          svgSeatId: seat.id,
          name: names.get(seat.id) ?? (seat.label?.trim() || `P${seat.floorNumber}-${seat.svgSeatId}`),
        })),
      });

      return tx.bus.findUnique({
        where: { id: bus.id },
        include: {
          seats: true,
          route: true,
          svgLayout: true,
        },
      });
    });
  }

  async createBusService(adminId: string, data: CreateBusServiceDto) {
    const admin = await AccountCompany(adminId);

    const bus = await prisma.bus.findUnique({
      where: { id: data.idBus, companyId: admin.company.id },
    });

    if (!bus) {
      throw new ForbiddenException(
        'No tienes permiso para realizar esta acción sobre este vehículo.',
      );
    }

    const services = await prisma.busService.createMany({
      data: data.services.map((s) => ({
        busId: data.idBus,
        serviceId: s.serviceId,
      })),
      skipDuplicates: true,
    });

    return services;
  }

  async editBus(adminId: string, busId: string, data: EditBusDto) {
    const admin = await AccountCompany(adminId);
    const bus = await prisma.bus.findUnique({
      where: { id: busId, companyId: admin.company.id },
    });
    if (!bus) throw new NotFoundException('Bus no encontrado o no autorizado.');

    if (data.routeId !== undefined && data.routeId !== bus.routeId) {
      await this.requireActiveReservedRoute(data.routeId);
      await this.assertNoFutureOperations(busId, admin.company.id);
    }

    return prisma.bus.update({
      where: { id: busId },
      data: {
        name: data.brand ?? bus.name,
        model: data.model ?? bus.model,
        plate: data.plate ?? bus.plate,
        floors: data.floors ?? bus.floors,
        seatsTotal: data.seatsTotal ?? bus.seatsTotal,
        allowPackages: data.allowPackages ?? bus.allowPackages,
        /* CAPACIDAD TOTAL DEL VEHÍCULO */
        cargoMaxWeight: data.cargoMaxWeight ?? bus.cargoMaxWeight,
        cargoMaxLength: data.cargoMaxLength ?? bus.cargoMaxLength,
        cargoMaxWidth: data.cargoMaxWidth ?? bus.cargoMaxWidth,
        cargoMaxHeight: data.cargoMaxHeight ?? bus.cargoMaxHeight,
        /* LÍMITES POR PAQUETE */
        packageMaxWeight: data.packageMaxWeight ?? bus.packageMaxWeight,
        packageMaxLength: data.packageMaxLength ?? bus.packageMaxLength,
        packageMaxWidth: data.packageMaxWidth ?? bus.packageMaxWidth,
        packageMaxHeight: data.packageMaxHeight ?? bus.packageMaxHeight,
        type: data.type ?? bus.type,
        routeId: data.routeId ?? bus.routeId,
      },
    });
  }

  private async changeStatusChecked(
    bus: { id: string; status: BusStatus },
    companyId: string,
    newStatus: BusStatus,
  ) {
    if (!Object.values(BusStatus).includes(newStatus)) {
      throw new BadRequestException('Estado de bus invalido.');
    }
    if (bus.status === newStatus) {
      return { message: 'El bus ya tiene ese estado.', status: newStatus };
    }
    if (newStatus !== BusStatus.ACTIVE) {
      await this.assertNoFutureOperations(bus.id, companyId);
    }
    const updated = await prisma.bus.updateMany({
      where: { id: bus.id, companyId, status: bus.status },
      data: { status: newStatus },
    });
    if (updated.count !== 1) {
      throw new ConflictException('El estado del bus cambio. Actualiza la lista e intenta nuevamente.');
    }
    return { message: `Estado del bus actualizado a ${newStatus}.`, status: newStatus };
  }

  /** Ruta historica: solo permite alternar ACTIVE/INACTIVE. */
  async deleteBus(adminId: string, busId: string) {
    const admin = await AccountCompany(adminId);
    const bus = await prisma.bus.findFirst({
      where: { id: busId, companyId: admin.company.id },
      select: { id: true, status: true },
    });
    if (!bus) throw new NotFoundException('Bus no encontrado o no autorizado.');
    if (bus.status === BusStatus.MAINTENANCE) {
      throw new ConflictException('Utiliza el cambio explicito de estado para salir de mantenimiento.');
    }
    const next = bus.status === BusStatus.ACTIVE ? BusStatus.INACTIVE : BusStatus.ACTIVE;
    return this.changeStatusChecked(bus, admin.company.id, next);
  }

  async setBusStatus(adminId: string, busId: string, status: BusStatus) {
    const admin = await AccountCompany(adminId);
    const bus = await prisma.bus.findFirst({
      where: { id: busId, companyId: admin.company.id },
      select: { id: true, status: true },
    });
    if (!bus) throw new NotFoundException('Bus no encontrado o no autorizado.');
    return this.changeStatusChecked(bus, admin.company.id, status);
  }


  async deleteBusService(adminId: string, serviceId: string, busId: string) {
    const admin = await AccountCompany(adminId);

    const service = await prisma.busService.findFirst({
      where: {
        id: serviceId,
        bus: { companyId: admin.company.id },
      },
    });

    if (!service)
      throw new NotFoundException('Servicio no encontrado o no autorizado.');

    await prisma.busService.delete({
      where: { id: serviceId, busId: busId },
    });

    return { message: 'Servicio desactivado correctamente' };
  }







}
