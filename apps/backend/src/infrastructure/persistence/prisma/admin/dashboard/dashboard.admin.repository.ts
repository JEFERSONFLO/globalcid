import { UnauthorizedException, ForbiddenException, Injectable } from '@nestjs/common';

import { DashboardAdminRepository } from 'src/domain/repositories/admin/dashboard/dashboard.admin.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaDashboardAdminRepository implements DashboardAdminRepository {


  async AccountValid(adminId: string) {
    const account = await prisma.account.findUnique({
      where: { id: adminId, role: 'Adm' },
    });
    if (!account) {
      throw new ForbiddenException(
        'No cuenta con los permisos suficientes para acceder a esta función.',
      );
    }
  }

  async cardsdata(accountId: string): Promise<any> {
    await this.AccountValid(accountId);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const startOfLastWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalUsers,
      totalUsersLastMonth,
      newUsersToday,
      newUsersYesterday,
      activeUsers,
      activeUsersYesterday,
      inactiveUsers,
      inactiveUsersYesterday,

      totalPassengers,
      newPassengers,
      tripsToday,
      totalPassengersYesterday,
      tripsTodayYesterday,

      totalDrivers,
      activeDrivers,
      suspendedDrivers,
      inactiveDrivers,
      activeDriversYesterday,
      suspendedDriversYesterday,
      inactiveDriversYesterday,

      totalTrips,
      tripsTodayCount,
      tripsThisWeek,
      tripsThisMonth,
      tripsTodayYesterdayCount,
      tripsThisWeekLast,
      tripsThisMonthLast
    ] = await prisma.$transaction([
      // --- Usuarios ---
      prisma.user.count(),
      prisma.user.count({ where: { created_at: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      prisma.user.count({ where: { created_at: { gte: startOfToday } } }),
      prisma.user.count({ where: { created_at: { gte: startOfYesterday, lt: startOfToday } } }),
      prisma.user.count({ where: { account: { status: 'Active' } } }),
      prisma.user.count({ where: { account: { status: 'Active' }, created_at: { lt: startOfToday } } }),
      prisma.user.count({ where: { account: { status: 'Inactive' } } }),
      prisma.user.count({ where: { account: { status: 'Inactive' }, created_at: { lt: startOfToday } } }),

      // --- Pasajeros ---
      prisma.user.count({ where: { is_driver: false } }),
      prisma.user.count({ where: { is_driver: false, created_at: { gte: startOfToday } } }),
      prisma.trip.count({ where: { createdAt: { gte: startOfToday } } }),

      prisma.user.count({ where: { is_driver: false, created_at: { lt: startOfToday } } }),
      prisma.trip.count({ where: { createdAt: { gte: startOfYesterday, lt: startOfToday } } }),

      // --- Conductores ---
      prisma.driverProfile.count(),
      prisma.driverProfile.count({ where: { user: { account: { status: 'Active' } } } }),
      prisma.driverProfile.count({ where: { user: { account: { status: 'Suspended' } } } }),
      prisma.driverProfile.count({ where: { user: { account: { status: 'Inactive' } } } }),
      prisma.driverProfile.count({ where: { user: { account: { status: 'Active' } }, createdAt: { lt: startOfToday } } }),
      prisma.driverProfile.count({ where: { user: { account: { status: 'Suspended' } }, createdAt: { lt: startOfToday } } }),
      prisma.driverProfile.count({ where: { user: { account: { status: 'Inactive' } }, createdAt: { lt: startOfToday } } }),

      // --- Viajes completados ---
      prisma.trip.count({ where: { status: 'Completed' } }),
      prisma.trip.count({ where: { status: 'Completed', createdAt: { gte: startOfToday } } }),
      prisma.trip.count({ where: { status: 'Completed', createdAt: { gte: startOfWeek } } }),
      prisma.trip.count({ where: { status: 'Completed', createdAt: { gte: startOfMonth } } }),
      prisma.trip.count({ where: { status: 'Completed', createdAt: { gte: startOfYesterday, lt: startOfToday } } }),
      prisma.trip.count({ where: { status: 'Completed', createdAt: { gte: startOfLastWeek, lt: startOfWeek } } }),
      prisma.trip.count({ where: { status: 'Completed', createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
    ]);

    // --- Helper porcentaje seguro ---
    const calcularPorcentaje = (valorActual: number, valorReferencia: number, decimales = 2, esCrecimiento = true): string => {
      if (valorReferencia === 0) {
        if (valorActual === 0) return '0%';
        return esCrecimiento ? '100%' : '100%';
      }

      if (esCrecimiento) {
        // Crecimiento relativo respecto al valor de referencia
        return `${(((valorActual - valorReferencia) / valorReferencia) * 100).toFixed(decimales)}%`;
      } else {
        // Porcentaje respecto a un total
        return `${((valorActual / valorReferencia) * 100).toFixed(decimales)}%`;
      }
    };


    return {
      users: {
        total: totalUsers,
        today: newUsersToday,
        todayGrowth: calcularPorcentaje(newUsersToday, totalUsers, 2, false),
        active: activeUsers,
        activeGrowth: calcularPorcentaje(activeUsers, totalUsers, 2, false),
        inactive: inactiveUsers,
        inactiveGrowth: calcularPorcentaje(inactiveUsers, totalUsers, 2, false),
      },
      passengers: {
        total: totalPassengers,
        today: newPassengers,
        growth: calcularPorcentaje(newPassengers, totalPassengers, 2, false),
        tripsToday,
        tripsTodayPercent: calcularPorcentaje(tripsToday, tripsTodayYesterday),
      },
      drivers: {
        total: totalDrivers,
        active: activeDrivers,
        activePercent: calcularPorcentaje(activeDrivers, activeDriversYesterday),
        suspended: suspendedDrivers,
        suspendedPercent: calcularPorcentaje(suspendedDrivers, suspendedDriversYesterday),
        inactive: inactiveDrivers,
        inactivePercent: calcularPorcentaje(inactiveDrivers, inactiveDriversYesterday),
      },
      trips: {
        total: totalTrips,
        today: tripsTodayCount,
        todayPercent: calcularPorcentaje(tripsTodayCount, tripsTodayYesterdayCount),
        week: tripsThisWeek,
        weekPercent: calcularPorcentaje(tripsThisWeek, tripsThisWeekLast),
        month: tripsThisMonth,
        monthPercent: calcularPorcentaje(tripsThisMonth, tripsThisMonthLast),
      },
    };
  }
}
