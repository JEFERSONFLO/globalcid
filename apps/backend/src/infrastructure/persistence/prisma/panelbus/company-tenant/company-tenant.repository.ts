import { Injectable } from '@nestjs/common';
import { CompanyType, TravelType, VehicleTypeCompany } from 'generated/prisma/client';
import { CompanyTenantRepository } from 'src/domain/repositories/panelbus/company-tenant/company-tenant.repository';
import { prisma } from 'src/lib/prisma';
import { accountValidUser } from 'src/utils/admin-utils';

@Injectable()
export class PrismaCompanyTenantRepository implements CompanyTenantRepository {


  async findAll(accounId: string, type: CompanyType, routeId: string): Promise<any> {
    await accountValidUser(accounId);
    const Tenant = await prisma.companyTenant.findMany({
      where: { type: type, buses: { some: { routeId: routeId } } },
      select: {
        id: true,
        name: true,
        status: true,
        publicData: { select: { logoUrl: true } },
        score: { select: { average: true } },
      },
    });
    return Tenant;
  }
  async listBus(accounId: string, id: string, date: string, routeId: string, travelType?: TravelType, vehicleTypeCompany?: VehicleTypeCompany) {
    await accountValidUser(accounId);

    const hasTime = date.includes(':');
    let where: any;


    if (hasTime) {
      const iso = date.replace(' ', 'T') + 'Z';
      where = {
        startDate: new Date(iso),
        bus: { companyId: id, routeId },
      };
    } else {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      where = {
        startDate: { gte: start, lte: end },
        bus: { companyId: id, routeId },
      };

      // 👉 Agregar travelType solo si es un valor válido del enum
      if (Object.values(TravelType).includes(travelType as TravelType)) {
        where.type = travelType;
      }

      // 👉 Agregar vehicleTypeCompany solo si es un valor válido del enum
      if (Object.values(VehicleTypeCompany).includes(vehicleTypeCompany as VehicleTypeCompany)) {
        where.bus.typeVehicle = vehicleTypeCompany;
      }
    }
    const buses = await prisma.busAvailability.findMany({
      where,
      select: {
        id: true,
        available: true,
        departureTime: true,
        durationMinutes: true,
        arrivalTime: true,
        price: true,
        arrivalTerminal: {
          select: {
            name: true,
            address: true,
          },
        },
        departureTerminal: {
          select: {
            name: true,
            address: true,
          },
        },
        bus: {
          select: {
            id: true,
            name: true,
            model: true,
            plate: true,
            floors: true,
            seatsTotal: true,
            allowPackages: true,
            type: true,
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
          },
        },
      },
    });
    return buses.map((b) => ({
      ...b,
      price: Number(b.price),
    }));
  }

  async liscars(accounId: string, id: string, date: string, routeId: string) {
    await accountValidUser(accounId);

    const hasTime = date.includes(':');
    let where: any;

    if (hasTime) {
      const iso = date.replace(' ', 'T') + 'Z';
      where = {
        startDate: new Date(iso),
        bus: { companyId: id, routeId },
      };
    } else {
      const start = new Date(`${date}T00:00:00.000Z`);
      const end = new Date(`${date}T23:59:59.999Z`);
      where = {
        startDate: { gte: start, lte: end },
        bus: { companyId: id, routeId },
      };
    }
    const buses = await prisma.busAvailability.findMany({
      where,
      select: {
        id: true,
        available: true,
        departureTime: true,
        durationMinutes: true,
        arrivalTime: true,
        price: true,
        arrivalTerminal: {
          select: {
            name: true,
            address: true,
          },
        },
        departureTerminal: {
          select: {
            name: true,
            address: true,
          },
        },
        bus: {
          select: {
            id: true,
            name: true,
            model: true,
            plate: true,
            floors: true,
            seatsTotal: true,
            allowPackages: true,
            maxSize: true,
            maxWeight: true,
            type: true,
            typeVehicle: true,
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
          },
        },
      },
    });
    return buses.map((b) => ({
      ...b,
      price: Number(b.price),
    }));
  }


}
