import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { prisma } from 'src/lib/prisma';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';

interface CompanyUserSession {
  id: string;
  companyId: string;
  isActive: boolean;
  role: {
    id: string;
    name: string;
    companyId: string | null;
    isActive: boolean;
  } | null;
}

/** Autoriza ADMIN o un permiso delegado concreto, sin conceder gestion de roles. */
@Injectable()
export class CompanyUserManagementGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      user?: CompanyUserSession;
      params?: { id?: string };
    }>();
    const user = request.user;
    const role = user?.role;

    // Sesion, usuario y rol deben pertenecer al mismo contexto de empresa.
    if (!user?.id || !user.companyId || user.isActive !== true ||
        !role?.id || role.isActive !== true ||
        (role.companyId !== null && role.companyId !== user.companyId)) {
      throw new ForbiddenException('Usuario o rol no autorizado');
    }

    if (role.name === 'ADMIN') return true;

    const permissionKey = this.reflector.getAllAndOverride<string>(
      PERMISSION_KEY, [context.getHandler(), context.getClass()],
    );
    // Solo se permiten estos permisos delegables; crear usuarios y gestionar roles no se delegan.
    if (permissionKey !== 'view_users_admin' &&
        permissionKey !== 'update.admin.users' && permissionKey !== 'admin.changeStatus') {
      throw new ForbiddenException('Operacion no delegable');
    }

    // Confirmar el permiso vigente en la BD, para la empresa y el rol de esta sesion.
    const authorized = await prisma.companyUser.findFirst({
      where: {
        id: user.id,
        companyId: user.companyId,
        isActive: true,
        role: {
          is: {
            id: role.id,
            isActive: true,
            OR: [{ companyId: user.companyId }, { companyId: null }],
            permissions: {
              some: {
                permission: {
                  key: permissionKey,
                  OR: [{ companyId: user.companyId }, { companyId: null }],
                },
              },
            },
          },
        },
      },
      select: { id: true },
    });
    if (!authorized) {
      throw new ForbiddenException('No tienes el permiso requerido');
    }

    // El listado exige view_users_admin, sin necesidad de un ID de destino.
    if (permissionKey === 'view_users_admin') return true;

    // Impedir que una cuenta delegada edite o desactive cuentas ADMIN.
    const targetId = request.params?.id;
    if (!targetId) throw new NotFoundException('Usuario no encontrado');
    const target = await prisma.companyUser.findFirst({
      where: { id: targetId, companyId: user.companyId },
      select: { role: { select: { name: true } } },
    });
    if (!target) throw new NotFoundException('Usuario no encontrado en tu empresa');
    if (target.role?.name === 'ADMIN') {
      throw new ForbiddenException('No puedes administrar cuentas ADMIN');
    }

    return true;
  }
}
