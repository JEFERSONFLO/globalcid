import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { LogoutRepository } from 'src/domain/repositories/app/auth/logout.repository';
import { prisma } from 'src/lib/prisma';
import { hashSessionToken } from 'src/utils/auth/session-token.util';

@Injectable()
export class PrismaLogoutRepository implements LogoutRepository {

  async logout(accountId: string, token: string): Promise<{ message: string }> {
    const tokenHash = hashSessionToken(token);
    const session = await prisma.session.findFirst({
      where: { session_token: tokenHash },
    });

    if (!session) {
      throw new BadRequestException('La sesión no existe');
    }
    if (session.account_id !== accountId) {
      throw new ForbiddenException('No tienes permiso para cerrar esta sesión');
    }
    if (!session.is_active) {
      throw new BadRequestException('La sesión ya está cerrada');
    }
    if (session.expires_at < new Date()) {
      throw new BadRequestException('La sesión ha expirado');
    }

    await prisma.session.update({
      where: { id: session.id },
      data: {
        is_active: false,
      },
    });
    return { message: 'Sesión cerrada exitosamente' };
  }
  async validateToken(token: string): Promise<{ valid: boolean }> {
    const tokenHash = hashSessionToken(token);
    const session = await prisma.session.findFirst({
      where: { session_token: tokenHash, is_active: true },
    });

    if (!session) {
      return { valid: false };
    }

    if (session.expires_at < new Date()) {
      return { valid: false };
    }

    return { valid: true };
  }
}

export const now = new Date();
