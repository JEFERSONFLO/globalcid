import {
  UnauthorizedException,
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { CheckRepository } from 'src/domain/repositories/admin/auth/check/check.repository';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaCheckRepository implements CheckRepository {


  async validateAdminToken(token: string) {
    const session = await prisma.adminSession.findUnique({
      where: { token },
      select: {
        id: true,
        isActive: true,
        token: true,
        expiresAt: true,
        adminId: true,
      },
    });

    if (!session) {
      throw new UnauthorizedException('Token no encontrado en DB');
    }

    if (!session.isActive) {
      throw new UnauthorizedException('Sesión inactiva');
    }

    if (session.expiresAt < new Date()) {
      throw new UnauthorizedException('Token expirado');
    }

    return session;
  }

  async logoutAdmin(token: string) {
    const session = await prisma.adminSession.findUnique({
      where: { token },
    });
    if (!session) {
      throw new BadRequestException('No se encontro sesion activa');
    }
    const sessionupdate = await prisma.adminSession.update({
      where: { id: session?.id },
      data: {
        isActive: false,
      },
    });
    return true;
  }

  async validateTokenUsers(token: string) {
    const session = await prisma.session.findUnique({
      where: { session_token: token },
      select: {
        id: true,
        is_active: true,
        session_token: true,
        expires_at: true,
        account_id: true,
      },
    });

    if (!session) {
      throw new UnauthorizedException('Token no encontrado en DB');
    }

    if (!session.is_active) {
      throw new UnauthorizedException('Sesión inactiva');
    }

    if (session.expires_at < new Date()) {
      throw new UnauthorizedException('Token expirado');
    }

    return session;
  }
}
