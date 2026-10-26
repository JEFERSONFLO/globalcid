import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AssignPermissionsToRoleDto } from 'src/aplication/dtos/CompanyTenant/access/access.dto';
import { PermissionCreateManyDto } from 'src/aplication/dtos/CompanyTenant/access/permissions.dto';
import { RoleDto } from 'src/aplication/dtos/panelbus/access/role.dto';
import { AccessRepository } from 'src/domain/repositories/CompanyTenant/access/access.repository';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';

@Injectable()
export class PrismaPanelBusAccessRepository implements AccessRepository {
  async companies(companyUserId: string) {
    return prisma.companyTenant.findMany({
      select: {
        id: true,
        name: true,
      },
    });
  }

  async myAccess(companyUserId: string): Promise<any> {
    const roles = await prisma.companyRole.findMany({
      where: {
        users: {
          some: { id: companyUserId },
        },
      },
      select: {
        id: true,
        name: true,
        permissions: {
          select: {
            permission: {
              select: {
                id: true,
                key: true,
              },
            },
          },
        },
      },
    });

    return roles.map(role => ({
      role: {
        id: role.id,
        name: role.name,
      },
      permissions: role.permissions.map(p => ({
        id: p.permission.id,
        key: p.permission.key,
      })),
    }));
  }

  async permissions(companyUserId: string, page: number, limit: number) {
    const admin = await AccountCompany(companyUserId);
    // Permisos globales (companyId null) y permisos de la empresa actual.
    const where = {
      OR: [{ companyId: null }, { companyId: admin.company.id }],
    };
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      prisma.companyPermission.findMany({
        where,
        select: { id: true, key: true, name: true, },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.companyPermission.count({ where }),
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
  async assignPermissionsToRole(companyUserId: string, body: AssignPermissionsToRoleDto) {
    const admin = await AccountCompany(companyUserId);
    const { roleId } = body;
    const permissionIds = [...new Set(body.permissionIds)];

    // No aceptar roles ajenos, globales ni roles de sistema.
    const roleExists = await prisma.companyRole.findFirst({
      where: { id: roleId, companyId: admin.company.id, isSystem: false },
      select: { id: true },
    });

    if (!roleExists) {
      throw new NotFoundException('El rol no existe');
    }

    const permissions = await prisma.companyPermission.findMany({
      where: {
        id: { in: permissionIds },
        OR: [{ companyId: null }, { companyId: admin.company.id }],
      },
      select: { id: true },
    });

    if (permissions.length !== permissionIds.length) {
      throw new BadRequestException('Uno o más permisos no existen');
    }

    // Buscar permisos ya asignados
    const existingPermissions = await prisma.companyRolePermission.findMany({
      where: {
        roleId,
        permissionId: {
          in: permissionIds,
        },
      },
      select: {
        permissionId: true,
      },
    });

    const existingIds = new Set(
      existingPermissions.map((p) => p.permissionId),
    );

    const permissionsToCreate = permissionIds.filter(
      (id) => !existingIds.has(id),
    );

    const permissionsToDelete = permissionIds.filter((id) =>
      existingIds.has(id),
    );

    // Crear los que no existen
    if (permissionsToCreate.length > 0) {
      await prisma.companyRolePermission.createMany({
        data: permissionsToCreate.map((permissionId) => ({
          roleId,
          permissionId,
        })),
      });
    }

    // Eliminar los que ya existen
    if (permissionsToDelete.length > 0) {
      await prisma.companyRolePermission.deleteMany({
        where: {
          roleId,
          permissionId: {
            in: permissionsToDelete,
          },
        },
      });
    }

    return {
      message: 'Permisos actualizados correctamente',
      assigned: permissionsToCreate,
      unassigned: permissionsToDelete,
    };
  }

  async removePermission(
    companyUserId: string,
    body: AssignPermissionsToRoleDto,
  ): Promise<{ message: string; removed: number }> {
    const admin = await AccountCompany(companyUserId);
    const { roleId, permissionIds } = body;

    const roleExists = await prisma.companyRole.findFirst({
      where: { id: roleId, companyId: admin.company.id, isSystem: false },
      select: { id: true },
    });

    if (!roleExists) {
      throw new NotFoundException('El rol no existe');
    }

    const result = await prisma.companyRolePermission.deleteMany({
      where: {
        roleId,
        permissionId: {
          in: permissionIds,
        },
      },
    });

    if (result.count === 0) {
      throw new BadRequestException('No se encontraron relaciones para eliminar');
    }

    return {
      message: 'Permisos removidos correctamente del rol',
      removed: result.count,
    };
  }

  async roles(companyUser: string, page: number, limit: number) {
    const admin = await AccountCompany(companyUser);
    const where = { companyId: admin.company.id };
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.companyRole.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          isSystem: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          permissions: {
            select: {
              permission: {
                select: {
                  id: true,
                  key: true,
                  name: true,
                  companyId: true,
                },
              },
            },
          },
          company: {
            select: {
              id: true,
              name: true,
              publicData: {
                select: {
                  logoUrl: true,
                },
              },
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
      }),

      prisma.companyRole.count({ where }),
    ]);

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

  async rolesforId(companyUser: string, id: string) {
    const admin = await AccountCompany(companyUser);
    return prisma.companyRole.findFirst({
      where: { id, companyId: admin.company.id },
      select: {
        id: true,
        name: true,
        isSystem: true,
        permissions: {
          select: {
            permission: {
              select: {
                id: true,
                key: true,
                companyId: true,
              },
            },
          },
        },
        company: {
          select: {
            id: true,
            name: true,
            publicData: {
              select: {
                logoUrl: true,
              },
            },
          },
        },
      },
    });
  }

  async createPermissions(data: PermissionCreateManyDto) {
    const keys = data.permissions.map(p => p.key);

    const existing = await prisma.companyPermission.findMany({
      where: { key: { in: keys } },
      select: { key: true },
    });

    if (existing.length > 0) {
      throw new BadRequestException(
        `Los siguientes permisos ya existen: ${existing.map(e => e.key).join(', ')}`,
      );
    }

    await prisma.companyPermission.createMany({
      data: data.permissions.map(p => ({
        key: p.key.trim(),
      })),
      skipDuplicates: true,
    });

    return {
      message: 'Los permisos fueron creados exitosamente.',
    };
  }

  async createPermissionsToCompany(companyUser: string) { }

  async createRole(companyUserId: string, data: RoleDto) {
    const admin = await AccountCompany(companyUserId);

    return prisma.companyRole.create({
      data: {
        ...data,
        companyId: admin.company.id,

      }
    })

  }

  async roleToggleStatus(companyUserId: string, id: string) {
    const admin = await AccountCompany(companyUserId);
    const companyId = admin.company.id;

    const role = await prisma.companyRole.findFirst({
      where: {
        id,
        companyId,
        isSystem: false,
      },
    });

    if (!role) {
      throw new NotFoundException(
        'El rol no existe, no pertenece a la empresa o es un rol del sistema.',
      );
    }
    if (role.isActive && admin.role?.id === role.id) {
      throw new BadRequestException('No puedes desactivar el rol con el que estás administrando');
    }

    // Evita reactivar sesiones anteriores: solo cambia el rol y revoca sesiones activas.
    // La transaccion garantiza que ambos cambios se confirmen o fallen juntos.
    const updatedRole = await prisma.$transaction(async (tx) => {
      const changed = await tx.companyRole.updateMany({
        where: { id: role.id, companyId, isSystem: false, isActive: role.isActive },
        data: { isActive: !role.isActive },
      });
      if (changed.count !== 1) {
        throw new ConflictException('El estado del rol cambió; actualiza la lista');
      }
      await tx.companyUserSession.updateMany({
        where: {
          isActive: true,
          companyUser: { is: { roleId: role.id, companyId } },
        },
        data: { isActive: false },
      });
      return tx.companyRole.findUniqueOrThrow({ where: { id: role.id } });
    });

    return {
      message: updatedRole.isActive
        ? 'Rol activado correctamente.'
        : 'Rol desactivado correctamente.',
      role: updatedRole,
    };
  }

}
