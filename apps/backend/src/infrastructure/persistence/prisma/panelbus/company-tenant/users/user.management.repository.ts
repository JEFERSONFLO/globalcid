import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { CreatePanelBusUserDto } from 'src/aplication/dtos/panelbus/user/create-user.dto';
import { UpdateUserBusDto } from 'src/aplication/dtos/panelbus/company-tenant/users/user-management.dto';
import { prisma } from 'src/lib/prisma';
import { RolesAdmin } from 'src/presentation/rest/panelbus/companytenant/subjectToCompany/subject.to.company.controller';
import { AccountCompany } from 'src/utils/admin-utils';
import * as bcrypt from 'bcryptjs';
@Injectable()
export class PrismaUserManagementRepository {
  async DisableEnable(adminId: string, id: string) {
    const admin = await AccountCompany(adminId);
    if (id === adminId) {
      throw new BadRequestException('No puedes desactivar tu propia cuenta');
    }

    // Un usuario delegado nunca puede cambiar cuentas ADMIN.
    const where = {
      id,
      companyId: admin.company.id,
      ...(admin.role?.name === 'ADMIN' ? {} : { role: { is: { name: { not: 'ADMIN' } } } }),
    };
    const user = await prisma.companyUser.findFirst({
      where,
      select: { id: true, isActive: true },
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado en tu empresa');
    }

    // Estado y revocacion de TODAS las sesiones se confirman juntos.
    // Al reactivar nunca se reactivan sesiones anteriores.
    await prisma.$transaction(async (tx) => {
      const result = await tx.companyUser.updateMany({
        where: { ...where, isActive: user.isActive },
        data: { isActive: !user.isActive },
      });
      if (result.count !== 1) {
        throw new ConflictException('El estado cambió; actualiza la lista e inténtalo de nuevo');
      }
      await tx.companyUserSession.updateMany({
        where: { companyUserId: id, isActive: true },
        data: { isActive: false },
      });
    });

    return {
      success: true,
      message: user.isActive
        ? 'Usuario desactivado correctamente'
        : 'Usuario activado correctamente',
    };
  }
  async adminAll(
    adminId: string,
    page: number,
    limit: number,
    role?: RolesAdmin
  ): Promise<any> {
    if (!Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestException('La paginación debe usar página positiva y límite de 1 a 100');
    }
    const admin = await AccountCompany(adminId);

    const skip = (page - 1) * limit;

    const where = {
      companyId: admin.company.id,
      NOT: { id: adminId },
      ...(role ? { role: { name: role } } : {}),
    };

    const [dataRaw, total] = await Promise.all([
      prisma.companyUser.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ first_name: 'asc' }, { id: 'asc' }],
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
      }),

      prisma.companyUser.count({ where }),
    ]);

    const data = dataRaw.map((a) => ({
      id: a.id,
      first_name: a.first_name,
      last_name: a.last_name,
      email: a.email,
      role: a.role?.name,
      isActive: a.isActive,
      sessions: a.sessions.map((s) => ({
        isActive: s.isActive,
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
      })),
      lastConnection: a.sessions[0]?.createdAt.toISOString() ?? 'NA',
    }));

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


  async update(adminId: string, id: string, data: UpdateUserBusDto) {
    const admin = await AccountCompany(adminId);
    // Evita valores vacíos, nulos y tipos inesperados antes de acceder a .trim().
    for (const value of [data.first_name, data.last_name, data.email]) {
      if (value !== undefined && (typeof value !== 'string' || !value.trim())) {
        throw new BadRequestException('Los datos del usuario deben ser textos no vacíos');
      }
    }
    // Solo los tres campos admitidos por el DTO; nunca enviar el body completo a Prisma.
    const changes = {
      ...(data.first_name !== undefined ? { first_name: data.first_name.trim() } : {}),
      ...(data.last_name !== undefined ? { last_name: data.last_name.trim() } : {}),
      ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
    };
    if (!Object.keys(changes).length || Object.values(changes).some((value) => !value)) {
      throw new BadRequestException('Indica al menos un dato válido para actualizar');
    }

    const where = {
      id,
      companyId: admin.company.id,
      ...(admin.role?.name === 'ADMIN' ? {} : { role: { is: { name: { not: 'ADMIN' } } } }),
    };

    try {
      const result = await prisma.companyUser.updateMany({
        where,
        data: changes,
      });
      if (result.count !== 1) {
        throw new NotFoundException('Usuario no encontrado en tu empresa');
      }
      return { success: true, message: 'Usuario actualizado correctamente.' };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('El correo electrónico ya está registrado');
      }
      throw error;
    }
  }
  async create(adminId: string, data: CreatePanelBusUserDto) {
    const admin = await AccountCompany(adminId);
    const companyId = admin.company.id;

    // No aceptar roles de otra empresa, globales no-sistema o inactivos.
    const role = await prisma.companyRole.findFirst({
      where: {
        id: data.role,
        isActive: true,
        OR: [{ companyId }, { companyId: null, isSystem: true }],
      },
      select: { id: true },
    });
    if (!role) {
      throw new BadRequestException('El rol no existe o no pertenece a tu empresa');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    try {
      const user = await prisma.companyUser.create({
        data: {
          companyId,
          first_name: data.first_name.trim(),
          last_name: data.last_name.trim(),
          dni: data.dni.trim(),
          email: data.email.trim().toLowerCase(),
          phone: data.phone?.trim() || null,
          address: data.address?.trim() || null,
          roleId: role.id,
          password: hashedPassword,
          isActive: true,
        },
        select: { id: true },
      });
      return { success: true, message: 'Usuario creado correctamente', id: user.id };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Ya existe un usuario con ese correo electrónico');
      }
      throw error;
    }
  }
}
