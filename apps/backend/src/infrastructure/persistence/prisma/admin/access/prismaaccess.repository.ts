import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AssignPermissionsToRoleDto } from 'src/aplication/dtos/CompanyTenant/access/access.dto';
import { PermissionCreateManyDto } from 'src/aplication/dtos/CompanyTenant/access/permissions.dto';
import { AccessRepository } from 'src/domain/repositories/CompanyTenant/access/access.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaAccessRepository implements AccessRepository {
  async companies(_adminId: string) {
    return prisma.companyTenant.findMany({
      select: { id: true, name: true },
    });
  }

  async myAccess(adminId: string): Promise<any> {
    const account = await prisma.staffAccount.findUnique({
      where: { id: adminId },
      select: {
        staffUser: {
          select: {
            staffRole: {
              select: {
                id: true,
                name: true,
                permissions: {
                  select: {
                    staffPermission: {
                      select: { id: true, key: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!account?.staffUser?.staffRole) {
      throw new NotFoundException(
        'No se encontró un rol asociado a la cuenta del administrador.',
      );
    }

    const role = account.staffUser.staffRole;
    return {
      role: { id: role.id, name: role.name },
      permissions: role.permissions.map(({ staffPermission }) => ({
        id: staffPermission.id,
        key: staffPermission.key,
      })),
    };
  }

  async permissions(_adminId: string) {
    return prisma.staffPermission.findMany({
      select: {
        id: true,
        key: true,
        name: true,
        description: true,
        category: true,
        staffModule: {
          select: { id: true, key: true, name: true },
        },
      },
      orderBy: [{ staffModule: { name: 'asc' } }, { name: 'asc' }],
    });
  }

  async assignPermissionsToRole(body: AssignPermissionsToRoleDto) {
    const permissionIds = [...new Set(body.permissionIds)];
    await this.assertRoleAndPermissions(body.roleId, permissionIds);

    await prisma.stafRolePermission.createMany({
      data: permissionIds.map((staffPermissionId) => ({
        staffRoleId: body.roleId,
        staffPermissionId,
      })),
      skipDuplicates: true,
    });

    return { message: 'Permisos Staff asignados correctamente al rol' };
  }

  async removePermission(
    body: AssignPermissionsToRoleDto,
  ): Promise<{ message: string; removed: number }> {
    const permissionIds = [...new Set(body.permissionIds)];
    await this.assertRoleAndPermissions(body.roleId, permissionIds);

    const result = await prisma.stafRolePermission.deleteMany({
      where: {
        staffRoleId: body.roleId,
        staffPermissionId: { in: permissionIds },
      },
    });

    return {
      message: 'Permisos Staff removidos correctamente del rol',
      removed: result.count,
    };
  }

  async roles(_adminId: string, page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;
    const [data, total] = await Promise.all([
      prisma.staffRole.findMany({
        select: {
          id: true,
          name: true,
          description: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          permissions: {
            select: {
              staffPermission: {
                select: { id: true, key: true, name: true },
              },
            },
          },
        },
        skip,
        take: safeLimit,
        orderBy: { name: 'asc' },
      }),
      prisma.staffRole.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        lastPage: Math.ceil(total / safeLimit),
      },
    };
  }

  async rolesforId(_adminId: string, id: string) {
    const role = await prisma.staffRole.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        isActive: true,
        permissions: {
          select: {
            staffPermission: {
              select: { id: true, key: true, name: true },
            },
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException('El rol Staff no existe');
    }
    return role;
  }

  async createPermissions(_data: PermissionCreateManyDto) {
    throw new BadRequestException(
      'El catálogo Staff se administra mediante el seed seed:admin-staff-rbac.',
    );
  }

  async createPermissionsToCompany(_adminId: string) {
    throw new BadRequestException(
      'Esta operación no pertenece al sistema de permisos Staff.',
    );
  }

  private async assertRoleAndPermissions(
    roleId: string,
    permissionIds: string[],
  ) {
    if (permissionIds.length === 0) {
      throw new BadRequestException('Debe enviar al menos un permiso');
    }

    const [role, permissions] = await Promise.all([
      prisma.staffRole.findUnique({
        where: { id: roleId },
        select: { id: true },
      }),
      prisma.staffPermission.findMany({
        where: { id: { in: permissionIds } },
        select: { id: true },
      }),
    ]);

    if (!role) {
      throw new NotFoundException('El rol Staff no existe');
    }
    if (permissions.length !== permissionIds.length) {
      throw new BadRequestException('Uno o más permisos Staff no existen');
    }
  }
}
