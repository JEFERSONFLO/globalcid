import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

interface CompanySessionUser {
  id: string;
  companyId: string;
  isActive: boolean;
  role: {
    name: string;
    companyId: string | null;
    isActive: boolean;
  } | null;
}

/**
 * Solo permite administrar roles y permisos al ADMIN activo de la empresa.
 * Debe ejecutarse despues de AdmincompanyTenantJwtGuard, que carga el usuario
 * y su rol directamente desde la sesion opaca y PostgreSQL.
 */
@Injectable()
export class CompanyAdminRoleGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ user?: CompanySessionUser }>();
    const user = request.user;
    const role = user?.role;

    // Un rol global (companyId=null) puede ser el ADMIN del sistema;
    // un rol especifico debe pertenecer a la misma empresa del usuario.
    if (
      !user?.id ||
      !user.companyId ||
      user.isActive !== true ||
      role?.name !== 'ADMIN' ||
      role.isActive !== true ||
      (role.companyId !== null && role.companyId !== user.companyId)
    ) {
      throw new ForbiddenException('Solo el ADMIN de la empresa puede administrar roles y permisos');
    }

    return true;
  }
}
