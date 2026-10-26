import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { DriverStatus, PaymentType } from 'generated/prisma/client';
import { ChangePassword } from 'src/aplication/dtos/CompanyTenant/users/users.dto';
import { CreatePaymentGatewayConfigDto, UpdatePaymentGatewayConfigDto } from 'src/aplication/dtos/admin/payment-gateway-config.dto';
import { LogoUpdate, UpdateCompanyDtoAdm } from 'src/aplication/dtos/admin/company-admin.dto';
import {
  LogoUpdateUser,
  UpdateUserDtoAdm,
} from 'src/aplication/dtos/admin/create-admin.dto';
import { UpdateRadiusDto } from 'src/aplication/dtos/admin/radius.dto';
import { CreateManyRouteDto, CreateRouteDto } from 'src/aplication/dtos/admin/route.dto';
import { AdminRepository } from 'src/domain/repositories/admin/admin/admin.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { FileUploadService } from 'src/infrastructure/file-upload/fileUploadService';
import { prisma } from 'src/lib/prisma';

import { accountValid } from 'src/utils/admin-utils';
import { decryptText, encryptText } from 'src/utils/crypto.util';
import { generateIndexId } from 'src/utils/generateIndexId';
@Injectable()
export class PrismaAdminRepository implements AdminRepository {
  constructor(
    private readonly emailservices: MailService,
    private readonly fileUploadService: FileUploadService,
  ) { }

  async meUpdate(adminId: string, data: UpdateUserDtoAdm) {
    const account = await accountValid(adminId);
    const update = await prisma.staffAccount.update({
      where: { id: account.id },
      data: {
        staffUser: {
          update: {
            data: {
              ...data
            }
          }
        }

      },
    });

    return { message: 'Usuario actualizado correctamente.' };
  }
  async meUpdateAvatar(adminId: string, data: LogoUpdateUser) {
    const account = await accountValid(adminId);

    await prisma.staffAccount.update({
      where: { id: account.id },
      data: {
        staffUser: {
          update: {
            data: {
              avatar: data.avatar,
            },
          },
        },
      },
    });

    return {
      message: 'Avatar actualizado correctamente.',
    };
  }
  async resetPassword(adminId: string) {
    const admin = await prisma.staffAccount.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        email: true,
        staffUser: {
          select: {
            id: true
          }
        }
      }
    });
    const userdata = await prisma.staffUser.findUnique({
      where: { id: admin?.staffUser?.id },
    });
    if (!admin) throw new Error('Administrador no encontrado');

    const token = randomBytes(20).toString('hex');

        await prisma.staffPasswordReset.create({
          data: {
            account_id: admin.id,
            staffAccountId: admin.id,
            token,
            expires_at: new Date(Date.now() + 15 * 60 * 1000),
          },
        });
    const url = `https://globalcid.vynacode.com/admin/user/change-password/${token}`;
    // Enviar correo
    await this.emailservices.sendGenericEmail({
      to: admin.email,
      subject: 'Restablecer contraseña',
      template: 'resetPassword',
      context: {
        url,
        firstName: userdata?.firstName!,
        lastName: userdata?.lastName!,
        avatar: userdata?.avatar!,
        email: admin.email!,
      },
    });

    return { message: 'el correo fue enviado correctamente.' };
  }


  async validationsPassword(adminId: string, data: ChangePassword) {
    const admin = await prisma.staffAccount.findUnique({
      where: { id: adminId },
    });
    if (!admin) throw new NotFoundException('Administrador no encontrado');

    const reset = await prisma.staffPasswordReset.findFirst({
      where: {
        account_id: admin.id,
        token: data.token,
        used: false,
        expires_at: { gt: new Date() },
      },
      orderBy: { created_at: 'desc' },
    });

    if (!reset) throw new BadRequestException('Token inválido o expirado');

    const hashedPassword = await bcrypt.hash(data.password, 10);
    await prisma.$transaction(async (tx) => {
      await tx.staffAccount.update({
        where: { id: admin.id },
        data: { password: hashedPassword },
      });
      await tx.staffPasswordReset.update({
        where: { id: reset.id },
        data: { used: true, codevalidate: true, token: null },
      });
      await tx.adminSession.updateMany({
        where: { adminId: admin.id, isActive: true },
        data: { isActive: false },
      });
    });

    return { message: 'Contraseña actualizada correctamente. Inicia sesión nuevamente.' };
  }

  async me(adminId: string) {
    const account = await accountValid(adminId);

    const user = await prisma.staffAccount.findUnique({
      where: { id: account.id },
      select: {
        id: true,
        email: true,
        status: true,
        created_at: true,
        updated_at: true,
        staffUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });
    return user;
  }

  async getCharts(adminId: string) {
    // Verificar que el admin existe y tiene permisos
    const admin = await prisma.staffAccount.findUnique({
      where: { id: adminId },
      select: { id: true },
    });

    if (!admin) {
      throw new UnauthorizedException('Admin not found');
    }

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);
    const lastMonth = new Date(today);
    lastMonth.setDate(lastMonth.getDate() - 30);

    // Obtener conteos actuales
    const [
      totalUsers,
      usersToday,
      usersYesterday,
      activeUsers,
      activeUsersYesterday,
      inactiveUsers,
      inactiveUsersYesterday,
      uniquePassengers,
      uniquePassengersYesterday,
      tripsToday,
      tripsYesterday,
      totalDrivers,
      totalDriversYesterday,
      activeDrivers,
      activeDriversYesterday,
      suspendedDrivers,
      suspendedDriversYesterday,
      inactiveDrivers,
      inactiveDriversYesterday,
      totalTrips,
      totalTripsYesterday,
      tripsTodayCount,
      tripsYesterdayCount,
      tripsThisWeek,
      tripsLastWeek,
      tripsThisMonth,
      tripsLastMonth,
    ] = await Promise.all([
      // Usuarios - actuales y de ayer para calcular cambios
      prisma.user.count(),
      prisma.user.count({
        where: {
          created_at: {
            gte: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.user.count({
        where: {
          created_at: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.user.count({
        where: {
          account: {
            status: 'Active',
          },
        },
      }),
      prisma.user.count({
        where: {
          account: {
            status: 'Active',
          },
          updated_at: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.user.count({
        where: {
          account: {
            status: 'Inactive',
          },
        },
      }),
      prisma.user.count({
        where: {
          account: {
            status: 'Inactive',
          },
          updated_at: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),

      // Pasajeros únicos
      prisma.reservation
        .groupBy({
          by: ['passengerId'],
          where: {
            passengerId: { not: null },
          },
          _count: {
            passengerId: true,
          },
        })
        .then((result) => result.length),
      prisma.reservation
        .groupBy({
          by: ['passengerId'],
          where: {
            passengerId: { not: null },
            createdAt: {
              gte: new Date(yesterday.setHours(0, 0, 0, 0)),
              lt: new Date(today.setHours(0, 0, 0, 0)),
            },
          },
          _count: {
            passengerId: true,
          },
        })
        .then((result) => result.length),

      // Viajes hoy
      prisma.reservation.count({
        where: {
          createdAt: {
            gte: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.reservation.count({
        where: {
          createdAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),

      // Conductores
      prisma.driverProfile.count(),
      prisma.driverProfile.count({
        where: {
          createdAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.driverProfile.count({
        where: { status: 'Approved' },
      }),
      prisma.driverProfile.count({
        where: {
          status: 'Approved',
          updatedAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.driverProfile.count({
        where: { status: 'Rejected' },
      }),
      prisma.driverProfile.count({
        where: {
          status: 'Rejected',
          updatedAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.driverProfile.count({
        where: { status: 'Pending' },
      }),
      prisma.driverProfile.count({
        where: {
          status: 'Pending',
          updatedAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),

      // Viajes completados
      prisma.trip.count({
        where: { status: 'Completed' },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            lt: new Date(today.setHours(0, 0, 0, 0)),
          },
        },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(new Date().setDate(new Date().getDate() - 7)),
          },
        },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(new Date().setDate(new Date().getDate() - 14)),
            lt: new Date(new Date().setDate(new Date().getDate() - 7)),
          },
        },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(new Date().setDate(new Date().getDate() - 30)),
          },
        },
      }),
      prisma.trip.count({
        where: {
          status: 'Completed',
          createdAt: {
            gte: new Date(new Date().setDate(new Date().getDate() - 60)),
            lt: new Date(new Date().setDate(new Date().getDate() - 30)),
          },
        },
      }),
    ]);

    // Función helper para calcular cambios
    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? `+${current}` : '0';
      const change = current - previous;
      return change >= 0 ? `+${change}` : `${change}`;
    };

    return {
      users: {
        total: totalUsers,
        today: usersToday,
        active: activeUsers,
        inactive: inactiveUsers,
        changes: {
          total: calculateChange(totalUsers, totalUsers - usersToday), // Aproximación
          today: calculateChange(usersToday, usersYesterday),
          active: calculateChange(activeUsers, activeUsersYesterday),
          inactive: calculateChange(inactiveUsers, inactiveUsersYesterday),
        },
      },
      passengers: {
        total: uniquePassengers,
        tripsToday: tripsToday,
        changes: {
          total: calculateChange(uniquePassengers, uniquePassengersYesterday),
          tripsToday: calculateChange(tripsToday, tripsYesterday),
        },
      },
      drivers: {
        total: totalDrivers,
        active: activeDrivers,
        suspended: suspendedDrivers,
        inactive: inactiveDrivers,
        changes: {
          total: calculateChange(totalDrivers, totalDriversYesterday),
          active: calculateChange(activeDrivers, activeDriversYesterday),
          suspended: calculateChange(
            suspendedDrivers,
            suspendedDriversYesterday,
          ),
          inactive: calculateChange(inactiveDrivers, inactiveDriversYesterday),
        },
      },
      trips: {
        total: totalTrips,
        today: tripsTodayCount,
        week: tripsThisWeek,
        month: tripsThisMonth,
        changes: {
          total: calculateChange(totalTrips, totalTripsYesterday),
          today: calculateChange(tripsTodayCount, tripsYesterdayCount),
          week: calculateChange(tripsThisWeek, tripsLastWeek),
          month: calculateChange(tripsThisMonth, tripsLastMonth),
        },
      },
    };
  }

  async createRoutes(routes: CreateRouteDto[]) {
    return prisma.route.createMany({
      data: routes,
      skipDuplicates: true,
    });
  }



  // Actualizar ruta
  async updateRoute(id: string, dto: any) {
    return prisma.route.update({
      where: { id },
      data: dto,
    });
  }

  // Activar / Desactivar ruta
  async toggleRouteStatus(id: string, dto: { active: boolean }) {
    return prisma.route.update({
      where: { id },
      data: { active: dto.active },
    });
  }

  async allRoutes(adminId: string, page: number, limit: number) {

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.route.findMany({
        select: {
          id: true,
          name: true,
          origin: true,
          originLat: true,
          originLng: true,
          destination: true,
          destinationLat: true,
          destinationLng: true,
          costPerSeat: true,
          active: true,
          tripMode: true
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.route.count({})
    ])

    return {
      data,
      meta: {
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    };
  }
  async recentDrivers(adminId: string) {
    return await prisma.driverProfile.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        alias: true,
        avatar: true,
        status: true,
      },
      take: 8,
    });
  }

  async charDriverStatus(adminId: string) {
    const statuses = Object.values(DriverStatus); // todos los posibles del enum
    const data = await prisma.driverProfile.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    return statuses.map((status) => ({
      status,
      count: data.find((d) => d.status === status)?._count.status || 0,
    }));
  }

  async createTask(adminId: string, title: string) {
    return prisma.task.create({
      data: {
        title,
        accountId: adminId,
      },
    });
  }

  async deleteTask(adminId: string, taskId: string) {
    // valida que la tarea pertenezca al admin
    const task = await prisma.task.findFirst({
      where: { id: taskId, accountId: adminId },
    });

    if (!task) throw new Error('Tarea no encontrada o sin permisos.');

    await prisma.task.delete({
      where: { id: taskId },
    });

    return { message: 'Tarea eliminada correctamente.' };
  }

  async allTasks(adminId: string) {
    return await prisma.task.findMany({
      where: { staffAccountId: adminId },
      orderBy: [{ completed: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async toggleTaskStatus(adminId: string, taskId: string, completed: boolean) {
    const task = await prisma.task.findFirst({
      where: { id: taskId, accountId: adminId },
    });

    if (!task) throw new Error('Tarea no encontrada o sin permisos.');

    return prisma.task.update({
      where: { id: taskId },
      data: { completed },
    });
  }
  async createQuickAccess(adminId: string, data: any) {
    return prisma.quickAccess.create({
      data: {
        key: data.key,
        label: data.label,
        icon: data.icon,
        path: data.path,
        description: data.description,
        order: data.order,
        accountId: adminId,
      },
    });
  }

  async deleteQuickAccess(adminId: string, quickAccessId: string) {
    const access = await prisma.quickAccess.findFirst({
      where: { id: quickAccessId, accountId: adminId },
    });

    if (!access) throw new Error('Acceso rápido no encontrado o sin permisos.');

    await prisma.quickAccess.delete({
      where: { id: quickAccessId },
    });

    return { message: 'Acceso rápido eliminado correctamente.' };
  }

  async getAllQuickAccess(adminId: string) {
    return prisma.quickAccess.findMany({
      where: { accountId: adminId },
      orderBy: { order: 'asc' },
    });
  }

  async getAllUserTypes(adminId: string) {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);

    // --- Conteo total ---
    const totalUserTypes = await prisma.user.count({
      where: { account: { status: 'Active' } },
    });
    const totalUserDrivers = await prisma.driverProfile.count({
      where: { status: 'Approved' },
    });
    const totalCompanyUsers = await prisma.companyTenant.count({
      where: { status: 'ACTIVE' },
    });

    // --- Nuevos y bajas del mes ---
    const newUserTypes = await prisma.user.count({
      where: {
        account: { status: 'Active' },
        created_at: { gte: startOfMonth, lt: endOfMonth },
      },
    });
    const deletedUserTypes = await prisma.user.count({
      where: {
        account: { status: 'Deleted' },
        updated_at: { gte: startOfMonth, lt: endOfMonth },
      },
    });

    const newUserDrivers = await prisma.driverProfile.count({
      where: {
        status: 'Approved',
        createdAt: { gte: startOfMonth, lt: endOfMonth },
      },
    });
    const deletedUserDrivers = await prisma.driverProfile.count({
      where: {
        status: 'Rejected',
        updatedAt: { gte: startOfMonth, lt: endOfMonth },
      },
    });

    const newCompanyUsers = await prisma.companyTenant.count({
      where: {
        status: 'ACTIVE',
        createdAt: { gte: startOfMonth, lt: endOfMonth },
      },
    });
    const deletedCompanyUsers = await prisma.companyTenant.count({
      where: {
        status: 'SUSPENDED',
        updatedAt: { gte: startOfMonth, lt: endOfMonth },
      },
    });

    // --- Construir respuesta ---
    const stats = [
      {
        id: 1,
        type: 'passenger',
        label: 'Usuarios',
        count: totalUserTypes,
        change: newUserTypes - deletedUserTypes,
        trend:
          newUserTypes - deletedUserTypes > 0
            ? 'up'
            : newUserTypes - deletedUserTypes < 0
              ? 'down'
              : 'stable',
      },
      {
        id: 2,
        type: 'driver',
        label: 'Conductores',
        count: totalUserDrivers,
        change: newUserDrivers - deletedUserDrivers,
        trend:
          newUserDrivers - deletedUserDrivers > 0
            ? 'up'
            : newUserDrivers - deletedUserDrivers < 0
              ? 'down'
              : 'stable',
      },
      {
        id: 3,
        type: 'company',
        label: 'Empresas',
        count: totalCompanyUsers,
        change: newCompanyUsers - deletedCompanyUsers,
        trend:
          newCompanyUsers - deletedCompanyUsers > 0
            ? 'up'
            : newCompanyUsers - deletedCompanyUsers < 0
              ? 'down'
              : 'stable',
      },
    ];

    return stats;
  }

  async companyMy(adminId: string) {
    const account = accountValid(adminId);
    const company = await prisma.companyInfo.findUnique({
      where: { id: 1 },
      select: {
        id: true,
        name: true,
        legalName: true,
        ruc: true,
        email: true,
        phone: true,
        address: true,
        website: true,
        logoUrl: true,
        supportEmail: true,
        supportPhone: true,
        facebookUrl: true,
        instagramUrl: true,
        twitterUrl: true,
        linkedinUrl: true,
        privacyPolicyUrl: true,
        termsUrl: true,
      },
    });
    return company;
  }
  async updateCompany(adminId: string, data: UpdateCompanyDtoAdm) {
    await accountValid(adminId);
    const update = await prisma.companyInfo.update({
      where: { id: 1 },
      data: {
        ...data,
      },
    });
    return { message: true };
  }
  async updateCompanyAvatar(adminId: string, data: LogoUpdate) {
    await accountValid(adminId);
    const update = await prisma.companyInfo.update({
      where: { id: 1 },
      data: {
        ...data,
      },
    });
    return { message: true };
  }
  async listCompany(adminId: string) {
    await accountValid(adminId);
    const companies = await prisma.companyTenant.findMany({
      select: {
        id: true,
        name: true,
        ruc: true,
        address: true,
        phone: true,
        status: true,
        type: true,
        publicData: {
          select: {
            id: true,
            logoUrl: true,
            website: true,
            description: true,
          },
        },
      },
    });
    return companies;
  }

  async toggleCompanyStatus(adminId: string, companyId: string) {
    await accountValid(adminId);

    const company = await prisma.companyTenant.findUnique({
      where: { id: companyId },
      select: { status: true },
    });

    if (!company) {
      throw new BadRequestException('Compañía no encontrada');
    }

    const newStatus = company.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';

    const updated = await prisma.companyTenant.update({
      where: { id: companyId },
      data: { status: newStatus },
    });

    return {
      message: `Estado actualizado a ${newStatus}`,
      company: updated,
    };
  }

  async createPaymentGateway(
    adminId: string,
    data: CreatePaymentGatewayConfigDto,
  ) {
    await accountValid(adminId);
    const companyId = 1;

    const encryptedData = {
      mpAccessTokenProd: encryptText(data.mpAccessTokenProd),
      mpClientIdProd: encryptText(data.mpClientIdProd),
      mpClientSecretProd: encryptText(data.mpClientSecretProd),
      mpAccessTokenSandbox: encryptText(data.mpAccessTokenSandbox),
      mpClientIdSandbox: encryptText(data.mpClientIdSandbox),
      mpClientSecretSandbox: encryptText(data.mpClientSecretSandbox),
      useSandbox: data.useSandbox ?? true,
      mpPublicKeyProd: data.mpPublicKeyProd,
      mpPublicKeySandbox: data.mpPublicKeySandbox,
    };

    return prisma.paymentGatewayConfig.create({
      data: {
        companyId,
        type: data.type,
        ...encryptedData,
      },
    });
  }

  async updatePaymentGateway(
    adminId: string,
    data: UpdatePaymentGatewayConfigDto,
  ) {
    await accountValid(adminId);
    const companyId = 1;

    const existing = await prisma.paymentGatewayConfig.findFirst({
      where: { companyId, type: data.type },
    });

    if (!existing) {
      throw new Error(`No existe configuración para actualizar: ${data.type}`);
    }

    const payload = buildUpdatePayload(data);

    return prisma.paymentGatewayConfig.update({
      where: { id: existing.id },
      data: payload,
    });
  }


  async getPaymentGatewayConfig(adminId: string, type: PaymentType) {
    const companyId = 1;

    // Buscar configuración existente
    const config = await prisma.paymentGatewayConfig.findFirst({
      where: { companyId, type },
    });

    if (!config) {
      throw new BadRequestException(`No se encontró la configuración de tipo ${type} para esta empresa.`)
      /* throw new Error(
        `No se encontró la configuración de tipo ${type} para esta empresa.`,
      ); */
    }

    // Desencriptar los tokens y clientId
    const decryptedTokenProd = decryptText(config.mpAccessTokenProd!);
    const decryptedClientIdProd = decryptText(config.mpClientIdProd!);
    const decryptedClientSecretProd = decryptText(config.mpClientSecretProd!);

    const decryptedTokenSandbox = decryptText(config.mpAccessTokenSandbox!);
    const decryptedClientIdSandbox = decryptText(config.mpClientIdSandbox!);
    const decryptedClientSecretSandbox = decryptText(
      config.mpClientSecretSandbox!,
    );

    // Función para enmascarar parcialmente
    const mask = (str: string) => {
      if (str.length <= 6) return '*'.repeat(str.length); // todo en asteriscos si muy corto
      const start = str.slice(0, 3);
      const end = str.slice(-3);
      const middle = '*'.repeat(str.length - 6); // cualquier longitud intermedia
      return `${start}${middle}${end}`;
    };

    return {
      id: config.id,
      companyId: config.companyId,
      type: config.type,
      mpAccessTokenProd: mask(decryptedTokenProd),
      mpClientIdProd: mask(decryptedClientIdProd),
      mpClientSecretProd: mask(decryptedClientSecretProd),
      mpAccessTokenSandbox: mask(decryptedTokenSandbox),
      mpClientIdSandbox: mask(decryptedClientIdSandbox),
      mpClientSecretSandbox: mask(decryptedClientSecretSandbox),
      mpPublicKeyProd: config.mpPublicKeyProd,
      mpPublicKeySandbox: config.mpPublicKeySandbox,
      useSandbox: config.useSandbox,
      createdAt: config.createdAt,
      updatedAt: config.updatedAt,

    };
  }



  async updateRadius(adminId: string, dto: UpdateRadiusDto) {
    const companyId = 1;

    const config = await prisma.driverConfig.upsert({
      where: {
        id: companyId,
      },
      update: {
        RADIUS_METERS: dto.RADIUS_METERS,
      },
      create: {
        id: companyId,
        RADIUS_METERS: dto.RADIUS_METERS,
      },
    });

    return {
      message: 'Radius guardado correctamente',
      RADIUS_METERS: config.RADIUS_METERS,
    };
  }

  async getRadius(adminId: string) {

    const config = 1;
    const configDriver = await prisma.driverConfig.findUnique({
      where: { id: config },
      select: {
        RADIUS_METERS: true
      }
    })
    return configDriver
  }


  async getRatings(driverId?: string, from?: string, to?: string) {


    const trips = await prisma.trip.findMany({
      where: { status: "Completed" },
      select: {
        id: true,
        rating: true,
        driver: {
          select: {
            id: true,
            alias: true,
            avatar: true,
            driverScore: {
              select: {
                id: true,
                currentScore: true
              }
            }
          }
        },
        reservations: {
          select: {
            rating: true,
            route: {
              select: {
                id: true,
                name: true
              }
            },
            passenger: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
                avatar: true,
                passengerScore: {
                  select: {
                    currentScore: true,
                  }
                }
              }
            }
          }
        }
      }
    })
    // convertimos cada objeto en { Trip: {...} }
    const formatted = trips.map(t => ({ Trip: t }));
    return formatted
  }















}
const ENCRYPT_FIELDS = [
  'mpAccessTokenProd',
  'mpClientIdProd',
  'mpClientSecretProd',
  'mpAccessTokenSandbox',
  'mpClientIdSandbox',
  'mpClientSecretSandbox',
];

function buildUpdatePayload(data: Partial<CreatePaymentGatewayConfigDto>) {
  const result: any = {};

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;

    if (ENCRYPT_FIELDS.includes(key)) {
      result[key] = encryptText(value as string);
      continue;
    }

    result[key] = value;
  }

  return result;
}
