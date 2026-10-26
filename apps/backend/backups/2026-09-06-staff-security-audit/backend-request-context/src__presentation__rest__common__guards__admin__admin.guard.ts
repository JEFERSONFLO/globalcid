// src/infrastructure/persistence/prisma/Auth/guards/admin-jwt.guard.ts
import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { prisma } from 'src/lib/prisma';
import { AdminAuthContext } from './admin-auth-context';

@Injectable()
export class AdminJwtGuard extends AuthGuard('jwt') {


  constructor(private readonly jwtService: JwtService) {
    super();
  }

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<{
      cookies?: { access_token?: string };
      user?: AdminAuthContext;
    }>();
    const token = request.cookies?.access_token;
    if (!token) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    try {
      await this.jwtService.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    // 🔹 Buscar sesión de admin activa en Prisma
    const session = await prisma.staffSession.findFirst({
      where: { session_token: token, is_active: true },
      select: {
        id: true,
        is_active: true,
        expires_at: true,
        account: {
          select: {
            id: true,
            status: true,
            staffUser: {
              select: {
                staffRole: {
                  select: {
                    id: true,
                    name: true,
                    isActive: true,
                    permissions: {
                      select: {
                        staffPermission: {
                          select: {
                            key: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!session) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    // 🔹 Validar expiración
    if (session.expires_at < new Date()) {
      await prisma.staffSession.update({
        where: { id: session.id },
        data: { is_active: false },
      });
      throw new UnauthorizedException('Sesión expirada');
    }

    if (session.account.status !== 'Active') {
      await prisma.staffSession.update({
        where: { id: session.id },
        data: { is_active: false },
      });
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    const role = session.account.staffUser?.staffRole;

    if (!role?.isActive) {
      await prisma.staffSession.update({
        where: { id: session.id },
        data: { is_active: false },
      });
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    request.user = {
      id: session.account.id,
      role: {
        id: role.id,
        name: role.name,
      },
      permissions: role.permissions.map(
        ({ staffPermission }) => staffPermission.key,
      ),
    };

    return true;
  }
}
