import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { prisma } from 'src/lib/prisma';

interface CompanyActor {
  id: string;
  companyId: string;
  isActive: boolean;
  role: { id: string; name: string; companyId: string | null; isActive: boolean } | null;
}

/** ADMIN or current update_company permission, scoped to the authenticated Bus tenant. */
@Injectable()
export class CompanyEditGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const user = context.switchToHttp().getRequest<{ user?: CompanyActor }>().user;
    const role = user?.role;
    if (!user?.id || !user.companyId || !user.isActive || !role?.id || !role.isActive ||
        (role.companyId !== null && role.companyId !== user.companyId)) {
      throw new ForbiddenException('Usuario o rol no autorizado');
    }
    if (role.name === 'ADMIN') return true;

    const authorized = await prisma.companyUser.findFirst({
      where: {
        id: user.id,
        companyId: user.companyId,
        isActive: true,
        company: { status: 'ACTIVE' },
        role: {
          is: {
            id: role.id,
            isActive: true,
            OR: [{ companyId: user.companyId }, { companyId: null }],
            permissions: {
              some: {
                permission: {
                  key: 'update_company',
                  OR: [{ companyId: user.companyId }, { companyId: null }],
                },
              },
            },
          },
        },
      },
      select: { id: true },
    });
    if (!authorized) throw new ForbiddenException('No tienes permiso para editar la empresa');
    return true;
  }
}
