import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BusStatus,
  ReservationStatus,
  TyposNotificationCompanyTenant,
} from 'generated/prisma/client';
import type { Prisma } from 'generated/prisma/client';
import { ConfirmReservationDto } from 'src/aplication/dtos/CompanyTenant/companyTenant.use-case';
import {
  CreateBusDto,
  CreateBusServiceDto,
  CreateServiceDto,
  EditBusDto,
} from 'src/aplication/dtos/CompanyTenant/subjectToCompany/subjectToCompany.use-case';
import { SubjectToCompanyRepository } from 'src/domain/repositories/CompanyTenant/subjectToCompany/subjectToCompany.repository';
import { AccountCompany, accountValidUser } from 'src/utils/admin-utils';
import { routetypeValid } from 'src/utils/type-route.utils';
import { UserForReservationSelect } from '../../selects/reservation.select';
import { ReservationValidator } from 'src/aplication/validators/reservation.validator';
import { parseReservationBusSeatIds, pendingBusHoldCutoff, validateAndLockBusSeatReservation } from 'src/utils/Reservation/Seats/reservation-bus-seat-lock';
import { withReservationBusHoldView } from 'src/utils/Reservation/Seats/reservation-bus-hold-view';

import {
  CreateAdminDto,
  CreateAdminWithRoleDto,
} from 'src/aplication/dtos/admin/create-admin.dto';
import * as bcrypt from 'bcryptjs';
import {
  CreateTerminalDto,
  UpdateTerminalDto,
} from 'src/aplication/dtos/admin/terminal.dto';
import {
  CreateAvailable,
  UpdateAvailable,
} from 'src/aplication/dtos/admin/bus-availability.dto';
import { CreateChoferDto, UpdateChoferDto } from 'src/aplication/dtos/panelbus/company-tenant/chofer/chofer.dto';
import { validMaxBus } from 'src/utils/limitBus-company.utils';
import { decrypt } from 'src/utils/companys/crypto-utils';
import { prisma } from 'src/lib/prisma';
import { ReservationStatusSP, RolesAdmin } from 'src/presentation/rest/panelbus/companytenant/subjectToCompany/subject.to.company.controller';
import { CreatePanelBusUserDto } from 'src/aplication/dtos/panelbus/user/create-user.dto';

@Injectable()
export class PrismaSubjectToCompanyRepository
  implements SubjectToCompanyRepository {




  async createService(adminId: string, data: CreateServiceDto) {
    // Validamos que el admin exista y tenga permisos
    const admin = await AccountCompany(adminId);

    if (!admin) {
      throw new ForbiddenException('No tienes permisos para crear servicios.');
    }

    try {
      const service = await prisma.service.create({
        data: {
          name: data.name,
          description: data.description,
          icon: data.icon,
        },
      });

      return service;
    } catch (error: any) {
      // Manejo de error si el servicio ya existe
      if (error.code === 'P2002' && error.meta?.target?.includes('name')) {
        throw new ForbiddenException('Ya existe un servicio con ese nombre.');
      }
      throw error;
    }
  }

  async findAll(query: any): Promise<any> { }
  async listBuses(adminId: string, routeId?: string) {
    const admin = await AccountCompany(adminId);

    const buses = await prisma.bus.findMany({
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
        }
      },
    });

    // Mapear los servicios para que coincidan con BusService
    const formattedBuses = buses.map((bus) => ({
      ...bus,
      services: bus.services.map((s) => ({
        id: s.id,
        name: s.service.name,
        icono: s.service.icon,
      })),
    }));

    return formattedBuses;
  }
  async seats(adminId: string, busId: string) {
    const admin = await AccountCompany(adminId);
    const bus = await prisma.bus.findUnique({
      where: { id: busId! },
      select: {
        id: true,
        name: true,
        floors: true,
        typeVehicle: true,
        type: true,
        svgLayout: {
          select: {
            id: true
          }
        },
        seats: {
          select: {
            id: true,
            name: true,
            svgSeat: {
              select: {
                svgSeatId: true
              }
            },
            isSpecial: true,
            operationalStatus: true,
            bookingStatus: true,
          },
        },
      },
    });
    return bus;
  }
  async seatsClient(accountId: string, busId: string) {
    /*  const admin = await accountValidUser(adminId); */
    const bus = await prisma.bus.findUnique({
      where: { id: busId! },
      select: {
        id: true,
        name: true,
        floors: true,
        seats: {
          select: {
            id: true,
            name: true,
            isSpecial: true,
            operationalStatus: true,
            bookingStatus: true,
            svgSeat: {
              select: {
                id: true,
                floorId: true,
                floor: {
                  select: {
                    id: true,
                    floor: true
                  }
                }
              }
            }
          },
        },
      },
    });
    return bus;
  }

  async seatsClientV2(busId: string) {
    /*  const admin = await accountValidUser(adminId); */
    const bus = await prisma.bus.findUnique({
      where: { id: busId! },
      select: {
        id: true,
        svgLayout: {
          select: {
            floors: true
          }
        },
      }

    })

    const seats = await prisma.busSeat.findMany({
      where: { busId: busId! },
      select: {
        id: true,
        name: true,
        operationalStatus: true,
        bookingStatus: true,
        svgSeat: {
          select: {
            id: true,
            floorId: true,
            svgSeatId: true,
          }
        }
      }
    });

    return { seats, bus };
  }
  async listServices(adminId: string) {
    const admin = await AccountCompany(adminId);

    const services = await prisma.service.findMany({
      select: {
        id: true,
        name: true,
        icon: true,
      },
    });
    return services;
  }






  async findUserForReservation(accountId: string) {
    return prisma.account.findFirst({
      where: { id: accountId },
      select: UserForReservationSelect,
    });
  }

  async reservationcompany(accountId: string, data: ConfirmReservationDto) {
    // Validaciones iniciales
    const user = await this.findUserForReservation(accountId);
    ReservationValidator.validateUserStatus(user?.status);

    const userData = user?.users?.[0];
    ReservationValidator.validateUserData(userData);

    const score = userData?.passengerScore?.[0]?.currentScore ?? null;
    ReservationValidator.validateScore(score, 'pasajero');


    const seatList = parseReservationBusSeatIds(data.seatIds);
    const hasEncomienda = Boolean(data.encomiendas?.length);

    const { reservation, busAvailability } = await prisma.$transaction(async (tx) => {
      const busAvailability = await validateAndLockBusSeatReservation(tx, {
        busAvailabilityId: data.busAvailabilityId,
        busId: data.busId,
        routeId: data.idRoute,
        seatIds: seatList,
        allowNoSeats: hasEncomienda,
      });
      const totalPrice = Number(busAvailability.price) * seatList.length;
      const reservation = await tx.reservationBus.create({
        data: {
          routeId: busAvailability.routeId!,
          busId: busAvailability.busId,
          passengerId: userData?.id,
          seatsReserved: seatList.length,
          totalPrice,
          status: 'PENDING',
          busAvailabilityId: busAvailability.id,
          reservedSeats: { create: seatList.map((seatId) => ({ seatId })) },
        },
        include: { reservedSeats: true },
      });
      if (data.encomiendas?.length) {
        await tx.encomienda.createMany({
          data: data.encomiendas.map((item) => ({
            reservationBusId: reservation.id,
            recipientName: item.recipient.fullName,
            recipientPhone: item.recipient.phoneNumber,
            recipientAddress: item.recipient.address,
            recipientDocument: item.recipient.identificationDocument,
            recipientSecretWord: item.recipient.secretWord ?? null,
            description: item.description,
            photoUrl: item.photoUrl ?? null,
            weight: item.weight,
            length: item.length,
            width: item.width,
            height: item.height,
            totalPrice: item.totalPrice,
          })),
        });
      }
      return { reservation, busAvailability };
    });

    await prisma.notificationCompanyTenant.create({
      data: {
        title: 'Nueva reserva de servicio independiente',
        body: `Se ha creado una nueva reserva con ID: ${reservation.id}`,
        typos: TyposNotificationCompanyTenant.Reservation,
        senderPassengerId: reservation.passengerId!,
      },
    }).catch((error: unknown) => console.error("ReservationBus: aviso no enviado", error));
    console.log({
      message: 'Reserva creada correctamente',
      busId: data.busId,
      routeId: data.idRoute,
      seatIds: seatList,
      totalPrice: Number(reservation.totalPrice),
    });

    return { reservation, busAvailability };
  }

  async reservationcompanyId(accountId: string, idReservation: string) {
    const account = await accountValidUser(accountId);
    const passengerIds = account.users.map((user) => user.id);
    // Un ID de reserva conocido nunca debe permitir consultar la compra de otro pasajero.
    if (!passengerIds.length) throw new NotFoundException('Reserva no encontrada.');
    const reservation = await prisma.reservationBus.findFirst({
      where: { id: idReservation, passengerId: { in: passengerIds } },
      select: {
        id: true,
        seatsReserved: true,
        totalPrice: true,
        encomienda: true,
        status: true,
        used: true,
        createdAt: true,
        encomiendas: {
          select: {
            id: true,
            dni: true,
            descripcion: true,
            palabraSecreta: true,
          },
        },
        busAvailability: {
          select: {
            id: true,
            departureTime: true,
            durationMinutes: true,
            arrivalTime: true,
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
            price: true,
            startDate: true,
            encomiendaCost: true,
          },
        },
        bus: {
          select: {
            id: true,
            name: true,
            company: {
              select: {
                name: true,
              },
            },
            route: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!reservation) throw new NotFoundException('Reserva no encontrada.');
    return withReservationBusHoldView(reservation);
  }

  async reservationHistory(
    accountId: string,
    status?: ReservationStatus,
    page: number = 1,
    perPage: number = 20,
  ) {
    const user = await accountValidUser(accountId);

    const whereClause: any = { passengerId: user.users[0].id };
    if (status) whereClause.status = status;

    const skip = (page - 1) * perPage;

    const reservations = await prisma.reservationBus.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
      select: {
        id: true,
        status: true,
        used: true,
        totalPrice: true,
        encomienda: true,
        createdAt: true,
        encomiendas: {
          select: {
            id: true,
            dni: true,
            descripcion: true,
            palabraSecreta: true,
          },
        },
        busAvailabilityId: true,
        busAvailability: {
          select: {
            id: true,
            arrivalTime: true,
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
            departureTime: true,
            price: true,
            startDate: true,
          },
        },
        bus: {
          select: {
            company: {
              select: {
                id: true,
                name: true,
                publicData: { select: { logoUrl: true } },
              },
            },
          },
        },
      },
    });

    // Conservamos status persistido e incorporamos metadatos de retención
    // calculados para que el cliente pueda mostrar PENDING vs. EXPIRED.
    return reservations.map((reservation) => withReservationBusHoldView(reservation));
  }


  async reservationAll(adminId: string, status?: ReservationStatusSP) {
    const admin = await AccountCompany(adminId);

    // Cada empresa solo puede consultar reservas de sus propias salidas.
    const now = new Date();
    const where: Prisma.ReservationBusWhereInput = {
      busAvailability: { companyTenantId: admin.company.id },
      // EXPIRED es un filtro virtual, no un nuevo valor del enum Prisma.
      ...(status === 'EXPIRED'
        ? {
          status: 'PENDING' as const,
          used: { in: ['ACTIVE', 'UNUSED'] as ('ACTIVE' | 'UNUSED')[] },
          createdAt: { lte: pendingBusHoldCutoff(now) },
        }
        : status && status !== 'ALL' ? { status } : {}),
    };

    const reservations = await prisma.reservationBus.findMany({
      where,
      select: {
        id: true,
        totalPrice: true,
        used: true,
        createdAt: true,
        reservedSeats: {
          select: {
            id: true,
            seat: {
              select: { id: true, name: true },
            },
          },
        },
        route: { select: { id: true, name: true } },
        bus: {
          select: {
            id: true,
            name: true,
            model: true,
            plate: true,
            floors: true,
            seatsTotal: true,
          },
        },
        passenger: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            dni: true,
            avatar: true,
            account: {
              select: {
                email: true,
              },
            },
          },
        },
        passengerclient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            documentNumber: true,
            email: true,
          },
        },
        seatsReserved: true,
        status: true,
        busAvailability: {
          select: {
            startDate: true,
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

            durationMinutes: true,
          },
        },
      },
    });

    return reservations.map((reservation) => withReservationBusHoldView(reservation, now));
  }

  async adminAll(adminId: string, role?: RolesAdmin): Promise<any> {
    const admin = await AccountCompany(adminId);

    const admins = await prisma.companyUser.findMany({
      where: { companyId: admin.company.id },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        role: {
          select: { name: true },
        },
        isActive: true,
        sessions: {
          select: {
            isActive: true,
            createdAt: true,
            expiresAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    return admins
      .filter((a) => !role || a.role?.name === role)
      .map((a) => ({
        id: a.id,
        name: `${a.first_name} ${a.last_name}`.trim(),
        email: a.email,
        role: a.role?.name,
        isActive: a.isActive,
        sessions: a.sessions.map((s) => ({
          isActive: s.isActive,
          createdAt: s.createdAt.toISOString(),
          expiresAt: s.expiresAt.toISOString(),
        })),
        lastConnection: a.sessions[0]?.createdAt.toISOString() ?? 'NA',a
      }));
  }
  async create(adminId: string, createAdminDto: CreatePanelBusUserDto) {
    const admin = await AccountCompany(adminId);
    const hashedPassword = await bcrypt.hash(createAdminDto.password, 10);
    const createAdmin = await prisma.companyUser.create({
      data: {
        companyId: admin.company.id,
        email: createAdminDto.email,
        phone: createAdminDto.phone,
        isActive: true,
        address: createAdminDto.address,
        dni: createAdminDto.dni,
        first_name: createAdminDto.first_name,
        last_name: createAdminDto.last_name,
        roleId: createAdminDto.role,
        password: hashedPassword,
      },
    });
    return { message: 'Registro Existoso.' };
  }

  async roles(adminId: string) {
    const admin = await AccountCompany(adminId);
    const roles = await prisma.companyRole.findMany({
      where: {
        isActive: true,
        OR: [
          { companyId: admin.company.id },
          { companyId: null, isSystem: true },
        ],
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: { name: 'asc' },
    });
    return roles;
  }












  async getconnectvalid(adminId: string) {
    const admin = await AccountCompany(adminId);
    const companyId = admin.company.id;

    const validate = await prisma.companyMPAccount.findUnique({
      where: { companyId },
      select: {
        id: true,
        collectorId: true,
        accessToken: true,
        refreshToken: true,
        tokenType: true,
        expiresIn: true,
        scope: true,
        publicKey: true,
        liveMode: true,
        connectedAt: true,
        codeVerifier: true,
      },
    });

    if (!validate) return false;

    const isValid = Object.values(validate).every((v) => v !== null && v !== undefined);

    return { isValid };
  }






  async validateBillingType(busid: string) {
    const bus = await prisma.bus.findUnique({
      where: { id: busid },
      select: {
        companyId: true,
      }
    })
    console.log("bus pasado del id recibido", bus)
    const company = await prisma.companyTenant.findUnique({
      where: { id: bus?.companyId },
      select: {
        subscriptions: {
          select: {
            id: true,
          }
        }
      }
    })
    console.log("company selecionada por el bus basado en la pertenecia de la company", company)
    const subscriptionId = company?.subscriptions[0].id
    console.log("subscriptionId", subscriptionId)
    const plan = await prisma.subscriptionPayment.findUnique({
      where: { id: subscriptionId },
      select: {
        billingType: true,
      },
    });
    console.log("plan ids", plan)
    if (!plan) {
      throw new BadGatewayException("El plan no existe");
    }

    if (!plan.billingType) {
      throw new BadGatewayException("El plan no tiene un tipo de facturación válido");
    }

    switch (plan.billingType) {
      case "COMMISSION":
        return { valid: true, billingType: "COMMISSION" };

      case "SUBSCRIPTION":
        return { valid: true, billingType: "SUBSCRIPTION" };

      default:
        throw new BadGatewayException("Tipo de facturación desconocido");
    }
  }


  async companyTokens(busid: string) {
    const Bus = await prisma.bus.findUnique({
      where: { id: busid },
      select: {
        companyId: true,
      }
    })
    console.log("bus pasado", Bus)
    const companyId = Bus?.companyId
    const tokenRecord = await prisma.companyMPAccount.findUnique({
      where: { companyId },
      select: {
        id: true,
        accessToken: true,
      }
    });

    if (!tokenRecord) {
      throw new Error('Company tokens not found');
    }

    const decryptedToken = decrypt(tokenRecord.accessToken)

    console.log("dato decrytedToken", decryptedToken)
    return {
      id: tokenRecord.id,
      accessToken: decryptedToken,
    };
  }




}
