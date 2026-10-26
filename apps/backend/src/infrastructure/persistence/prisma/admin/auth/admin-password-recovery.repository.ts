import { BadRequestException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { createHash, randomInt } from 'node:crypto';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { prisma } from 'src/lib/prisma';
import { StaffAuditAction } from 'generated/prisma/client';

const RESET_CODE_TTL_MS = 15 * 60 * 1000;
const GENERIC_RESPONSE = {
  message:
    'Si el correo está registrado, recibirás un código de restablecimiento.',
};

@Injectable()
export class AdminPasswordRecoveryRepository {
  constructor(private readonly mailService: MailService) {}

  async requestCode(email: string, context: { ipAddress?: string; userAgent?: string } = {}) {
    const account = await prisma.staffAccount.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: {
        id: true,
        email: true,
        status: true,
        staffUser: {
          select: { firstName: true, lastName: true, avatar: true },
        },
      },
    });

    if (!account || account.status !== 'Active') {
      return GENERIC_RESPONSE;
    }

    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const now = new Date();

    await prisma.$transaction(async tx => {
      await tx.staffPasswordReset.updateMany({ where: { account_id: account.id, used: false }, data: { used: true, token: null, codevalidate: false } });
      await tx.staffPasswordReset.create({ data: { account_id: account.id, staffAccountId: account.id, token: hashRecoveryCode(code), expires_at: new Date(now.getTime() + RESET_CODE_TTL_MS) } });
      await tx.staffAuditLog.create({ data: { target_account_id: account.id, action: StaffAuditAction.PASSWORD_RECOVERY_REQUESTED, ip_address: context.ipAddress, user_agent: context.userAgent } });
    });

    await this.mailService.sendAdminRecoveryCode(account.email, code, {
      firstName: account.staffUser?.firstName ?? null,
      lastName: account.staffUser?.lastName ?? null,
      avatar: account.staffUser?.avatar ?? null,
    });
    return GENERIC_RESPONSE;
  }

  async validateCode(code: string, context: { ipAddress?: string; userAgent?: string } = {}) {
    const reset = await this.findUsableReset(code);
    await prisma.staffPasswordReset.updateMany({
      where: { id: reset.id, used: false },
      data: { codevalidate: true },
    });
    await prisma.staffAuditLog.create({ data: { target_account_id: reset.staffAccount!.id, action: StaffAuditAction.PASSWORD_RECOVERY_VALIDATED, ip_address: context.ipAddress, user_agent: context.userAgent } });

    return { message: 'Código verificado correctamente.' };
  }

  async resetPassword(data: { code: string; password: string }, context: { ipAddress?: string; userAgent?: string } = {}) {
    const reset = await this.findUsableReset(data.code, true);
    const accountId = reset.staffAccount!.id;
    const password = await bcrypt.hash(data.password, 10);

    await prisma.$transaction(async (tx) => {
      await tx.staffAccount.update({
        where: { id: accountId },
        data: {
          password,
          failedLoginAttempts: 0,
          lastFailedLoginAt: null,
          lockUntil: null,
          loginVerificationCodeHash: null,
          loginVerificationExpiresAt: null,
          loginVerificationAttempts: 0,
          loginVerificationSentAt: null,
        },
      });
      await tx.staffPasswordReset.updateMany({
        where: { account_id: accountId, used: false },
        data: { used: true, token: null, codevalidate: false },
      });
      await tx.staffSession.updateMany({
        where: { account_id: accountId, is_active: true },
        data: { is_active: false },
      });
      await tx.staffAuditLog.create({ data: { target_account_id: accountId, action: StaffAuditAction.PASSWORD_RESET_COMPLETED, ip_address: context.ipAddress, user_agent: context.userAgent } });
    });

    return {
      message: 'Contraseña actualizada correctamente. Inicia sesión nuevamente.',
    };
  }

  private async findUsableReset(code: string, requireValidated = false) {
    const reset = await prisma.staffPasswordReset.findFirst({
      where: {
        token: hashRecoveryCode(code),
        used: false,
        expires_at: { gt: new Date() },
        ...(requireValidated ? { codevalidate: true } : {}),
      },
      include: { staffAccount: { select: { id: true, status: true } } },
      orderBy: { created_at: 'desc' },
    });

    if (!reset || !reset.staffAccount || reset.staffAccount.status !== 'Active') {
      throw new BadRequestException('Código inválido o expirado');
    }

    return reset;
  }
}

function hashRecoveryCode(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}
