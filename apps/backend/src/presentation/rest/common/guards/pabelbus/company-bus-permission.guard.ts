import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { prisma } from 'src/lib/prisma';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';

const BUS_PERMISSIONS = new Set([
  'view_buses',
  'create_buses',
  'update_buses',
  'change_status_buses',
  'manage_bus_services',
]);

interface BusActor {
  id: string;
  companyId: string;
  isActive: boolean;
  role: { id: string; name: string; companyId: string | null; isActive: boolean } | null;
}

/** Autoriza cada operacion Bus segun permiso y empresa; nunca confia en el menu del frontend. */
@Injectable()
export class CompanyBusPermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const key = this.reflector.getAllAndOverride<string>(PERMISSION_KEY, [
      context.getHandler(), context.getClass(),
    ]);
    if (!key || !BUS_PERMISSIONS.has(key)) {
      throw new ForbiddenException('Operacion de buses no autorizada');
    }

    const actor = context.switchToHttp().getRequest<{ user?: BusActor }>().user;
    const role = actor?.role;
    if (!actor?.id || !actor.companyId || !actor.isActive || !role?.id || !role.isActive ||
        (role.companyId !== null && role.companyId !== actor.companyId)) {
      throw new ForbiddenException('Cuenta o rol no autorizado');
    }

    // El guard opaco de sesion se ejecuta antes y comprueba el estado en PostgreSQL.
    if (role.name === 'ADMIN') return true;

    const allowed = await prisma.companyUser.findFirst({
      where: {
        id: actor.id,
        companyId: actor.companyId,
        isActive: true,
        company: { status: 'ACTIVE' },
        role: {
          is: {
            id: role.id,
            isActive: true,
            OR: [{ companyId: actor.companyId }, { companyId: null }],
            permissions: {
              some: { permission: {
                key,
                OR: [{ companyId: actor.companyId }, { companyId: null }],
              } },
            },
          },
        },
      },
      select: { id: true },
    });
    if (!allowed) throw new ForbiddenException(`No tienes el permiso '${key}'`);
    return true;
  }
}
