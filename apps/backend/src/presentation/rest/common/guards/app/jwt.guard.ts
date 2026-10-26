import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { prisma } from 'src/lib/prisma';
import { hashSessionToken } from 'src/utils/auth/session-token.util';


@Injectable()
export class JwtGuard extends AuthGuard('jwt') {


  constructor(private reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride('ispublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    // Validación JWT con Passport
    const can = (await super.canActivate(context)) as boolean;
    if (!can) return false;

    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    // Buscar sesión activa con ese token
    const session = await prisma.session.findFirst({
      where: {
        session_token: hashSessionToken(token),
      },
      include: {
        account: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    });

    if (!session || !session.is_active) {
      throw new UnauthorizedException('Sesión inválida o inactiva');
    }

    if (!request.user?.id || session.account_id !== request.user.id) {
      throw new UnauthorizedException(
        'La sesión no pertenece a la cuenta autenticada',
      );
    }

    const now = new Date();
    if (session.expires_at < now) {
      // Sesión expirada: desactivar la sesión en BD
      await prisma.session.update({
        where: { id: session.id },
        data: { is_active: false },
      });
      throw new UnauthorizedException('Sesión expirada');
    }

    if (session.account.status !== 'Active') {
      await prisma.session.update({
        where: { id: session.id },
        data: { is_active: false },
      });
      throw new UnauthorizedException('La cuenta no está activa');
    }

    return true;
  }
}
