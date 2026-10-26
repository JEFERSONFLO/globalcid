import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RecoverPassowrdDto } from 'src/aplication/dtos/email/RecoverPassowrd.dto';
import {
  RecoverPassword,
  ResetPassword,
} from 'src/aplication/interfaces/recoverPassword.interface';
import { ValidCode } from 'src/aplication/interfaces/validateCode.interface';
import { RecoverPasswordRepository } from 'src/domain/repositories/admin/auth/recover-password.repository';
import * as bcrypt from 'bcryptjs';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { ChangePasswordDto } from 'src/aplication/dtos/admin/auth/reset-password.dto';
import { prisma } from 'src/lib/prisma';
import { createHash, randomInt } from 'node:crypto';
@Injectable()
export class PrismaRecoverPasswordRepository
  implements RecoverPasswordRepository {


  constructor(@Inject(MailService) private readonly emailRepository: MailService) { }

  async recoverPassword(recoverPassword: RecoverPassword) {
    const genericResponse = {
      message:
        'Si el correo está registrado, recibirás un código de restablecimiento.',
    };
    const validEmail = await prisma.account.findFirst({
      where: { email: recoverPassword.email },
      include: {
        users: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar: true,
          },
        },
      },
    });
    if (!validEmail) {
      return genericResponse;
    }
    const code = generateCode();
    const codeHash = hashRecoveryCode(code);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await prisma.passwordReset.updateMany({
      where: {
        account_id: validEmail.id,
        used: false,
      },
      data: {
        token: null,
        used: true,
        codevalidate: false,
      },
    });
    await prisma.passwordReset.create({
      data: {
        token: codeHash,
        expires_at: expiresAt,
        account_id: validEmail.id,
      },
    });

    const data: RecoverPassowrdDto = {
      email: validEmail.email,
      first_name: validEmail.users?.[0]?.first_name ?? '',
      last_name: validEmail.users?.[0]?.last_name ?? '',
      code,
      avatar: validEmail.users?.[0]?.avatar ?? '',
    };
    await this.emailRepository.sendRecoverPassword(data);
    return genericResponse;
  }
  async validateCode(code: ValidCode) {
    const codeHash = hashRecoveryCode(code.code);
    const validateCode = await prisma.passwordReset.findFirst({
      where: { token: codeHash },
      select: {
        id: true,
        token: true,
        used: true,
        codevalidate: true,
        expires_at: true,
        account: {
          select: {
            id: true,
          },
        },
      },
    });
    if (!validateCode) {
      throw new BadRequestException('El codigo no es valido');
    }

    if (validateCode.codevalidate) {
      throw new BadRequestException('El codigo no se puede validar dos veces');
    }
    if (validateCode.used) {
      throw new BadRequestException('El codigo ya fue usado');
    }
    if (validateCode.expires_at.getTime() < new Date().getTime()) {
      throw new BadRequestException('El código ha expirado');
    }

    await prisma.passwordReset.update({
      where: { id: validateCode.id },
      data: {
        codevalidate: true,
      },
    });
    return { message: 'el codigo fue validado de manera exitosa' };
  }

  async resetPassword(data: ResetPassword) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const codeHash = hashRecoveryCode(data.code);

    await prisma.$transaction(async (tx) => {
      const validateCode = await tx.passwordReset.findFirst({
        where: { token: codeHash },
        select: {
          id: true,
          token: true,
          used: true,
          codevalidate: true,
          expires_at: true,
          account: {
            select: {
              id: true,
            },
          },
        },
      });
      if (!validateCode) {
        throw new BadRequestException('El código no es válido');
      }
      if (!validateCode.codevalidate) {
        throw new BadRequestException('El código no fue validado');
      }
      if (validateCode.used) {
        throw new BadRequestException('El codigo ya fue usado');
      }
      if (validateCode.expires_at.getTime() < new Date().getTime()) {
        throw new BadRequestException('El código ha expirado');
      }

      await tx.passwordReset.update({
        where: { id: validateCode.id },
        data: {
          token: null,
          used: true,
          codevalidate: false,
        },
      });
      await tx.account.update({
        where: { id: validateCode.account.id },
          data: {
            password: hashedPassword,
            failedLoginAttempts: 0,
            lastFailedLoginAt: null,
            lockUntil: null,
          },
      });
      await tx.session.updateMany({
        where: {
          account_id: validateCode.account.id,
          is_active: true,
        },
        data: { is_active: false },
      });
    });
    return { message: 'su contraseña fue restblecida con exito' };
  }

  async changePassword(accountId: string, data: ChangePasswordDto) {
    // Traemos la cuenta con su hash de contraseña y email
    const account = await prisma.account.findUnique({
      where: { id: accountId },
      select: { password: true, email: true },
    });

    if (!account) {
      throw new NotFoundException('Cuenta no encontrada');
    }

    if (!account.password) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }

    // Comparamos la contraseña ingresada con la almacenada
    const isPasswordValid = await bcrypt.compare(
      data.currentPassword,
      account.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('La contraseña actual es incorrecta');
    }

    // Si la contraseña es correcta, llamamos a recoverPassword con el email
    await this.recoverPassword({
      email: account.email,
    });

    return {
      message:
        'Contraseña correcta. Se envió el código de recuperación a su correo.',
    };
  }
}
function generateCode(length = 6): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(randomInt(chars.length));
  }
  return result;
}

function hashRecoveryCode(code: string): string {
  return createHash('sha256').update(code.trim().toUpperCase()).digest('hex');
}
