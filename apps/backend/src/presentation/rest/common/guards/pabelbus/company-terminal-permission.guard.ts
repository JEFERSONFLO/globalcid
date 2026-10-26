import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { prisma } from 'src/lib/prisma';
import { PERMISSION_KEY } from 'src/presentation/rest/common/decorators/panelbus/require-permission.decorator';

const TERMINAL_MUTATIONS = new Set(['create_terminals', 'update_terminals', 'delete_terminals']);

interface TerminalActor {
  id: string;
  companyId: string;
  isActive: boolean;
  role: { id: string; name: string; companyId: string | null; isActive: boolean } | null;
}

/** Valida permiso por operacion, con aislamiento de empresa, sin alterar los guards de sesion. */
@Injectable()
export class CompanyTerminalPermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.getAllAndOverride<string>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    // Sin metadata explicita, fallar cerrado: nunca autorizar cualquier escritura.
    if (!permission || !TERMINAL_MUTATIONS.has(permission)) {
      throw new ForbiddenException('Operacion de terminal no autorizada');
    }

    const actor = context.switchToHttp().getRequest<{ user?: TerminalActor }>().user;
    const role = actor?.role;
    if (!actor?.id || !actor.companyId || !actor.isActive || !role?.id || !role.isActive ||
        (role.companyId !== null && role.companyId !== actor.companyId)) {
      throw new ForbiddenException('Cuenta o rol no autorizado');
    }

    // El guard de sesion anterior ya valida en PostgreSQL empresa, cuenta y rol activos.
    if (role.name === 'ADMIN') return true;

    const match = await prisma.companyUser.findFirst({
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
              some: {
                permission: {
                  key: permission,
                  OR: [{ companyId: actor.companyId }, { companyId: null }],
                },
              },
            },
          },
        },
      },
      select: { id: true },
    });
    if (!match) throw new ForbiddenException(`No tienes el permiso '${permission}'`);
    return true;
  }
}
