import { BadRequestException, ConflictException, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import {
  deleteAccountDtoAdmin,
  ValidDeleteDto,
} from 'src/aplication/dtos/email/validDelete/validDelete.dto';
import { Account } from 'src/domain/entities/account.entity';
import { AccountRepository } from 'src/domain/repositories/app/account/account.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { prisma } from 'src/lib/prisma';
@Injectable()
export class PrismaAccountRepository implements AccountRepository {
  

  constructor(
    @Inject('IEmailService')
    private readonly emailRepository: MailService,
  ) {}
  async create(
    account: Omit<Account, 'id' | 'created_at' | 'updated_at'>,
  ): Promise<Account> {
    try {
      const created = await prisma.account.create({
        data: {
          email: account.email,
          phone: account.phone,
          password: account.password,
        },
      });
  
      return created as Account;
  
    } catch (error: any) {
      // Prisma error por constraint único
      if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
        throw new ConflictException('Este correo ya fue registrado anteriormente.');
      }
      // Otros errores
      throw new InternalServerErrorException('Error creando la cuenta');
    }
  }
  async findAll(): Promise<Account[]> {
    return [];
  }

  async findById(id: string): Promise<Account | null> {
    return null;
  }
  async validAccount(email: string): Promise<void> {
    const account = await prisma.account.findUnique({
      where: { email },
    });

    if (account) {
      throw new BadRequestException(
        'Este correo ya fue registrado anteriormente.',
      );
    }
  }
  async deleteAccount(id: string): Promise<{ message: string }> {
    const user = await prisma.user.findFirst({
      where: { account_id: id },
      select: {
        first_name: true,
        last_name: true,
        avatar: true,
        account: {
          select: {
            email: true,
            status: true,
          },
        },
      },
    });

    if (!user || !user.account) {
      throw new BadRequestException('Cuenta no encontrada.');
    }

    const { status, email } = user.account;

    if (['Deleted', 'Suspended'].includes(status)) {
      throw new BadRequestException(
        'Esta cuenta ya fue eliminada o suspendida anteriormente. Si necesita ayuda, por favor contacte al soporte: soporte@app-reservas.nextboost.tech',
      );
    }
    const validationCode = randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await prisma.account.update({
      where: { id },
      data: {
        validCodeDelete: validationCode,
        validCodeDeleteExpiresAt: expiresAt,
      },
    });

    const data = {
      first_name: user.first_name,
      last_name: user.last_name,
      email,
      avatar: user.avatar ?? undefined,
      validationCode,
    };
    await this.emailRepository.sendEmailValidDelete(data);
    return {
      message:
        'Se ha enviado un correo para validar la eliminación de su cuenta. El código es válido solo por 5 minutos, no lo comparta con nadie.',
    };
  }

  async validDeleteAccountMe(
    id: string,
    validationCode: string,
  ): Promise<{ message: string }> {
    const account = await prisma.account.findFirst({
      where: { id },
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

    if (!account) {
      throw new BadRequestException('Cuenta no encontrada.');
    }

    if (['Deleted', 'Suspended'].includes(account.status)) {
      throw new BadRequestException(
        'Esta cuenta ya fue eliminada o suspendida anteriormente. Si necesita ayuda, por favor contacte al soporte: soporte@app-reservas.nextboost.tech',
      );
    }

    const now = new Date();

    const isCodeInvalid =
      account.validCodeDelete !== validationCode ||
      !account.validCodeDeleteExpiresAt ||
      account.validCodeDeleteExpiresAt < now;

    if (isCodeInvalid) {
      throw new BadRequestException('Código no válido o expirado.');
    }

    await prisma.account.update({
      where: { id },
      data: {
        status: 'Deleted',
        validCodeDelete: null,
        validCodeDeleteExpiresAt: null,
      },
    });
    const user = account.users?.[0];

    const data: ValidDeleteDto = {
      email: account.email,
      first_name: user?.first_name,
      last_name: user?.last_name,
      avatar: user?.avatar ?? undefined,
    };
    await this.emailRepository.sendAccountDelete(data);
    return { message: 'la cuenta fue eliminada correctamente' };
  }

  async deleteAccountById(
    id: string,
    requesterId: string,
  ): Promise<{ message: string }> {
    const requesterAccount = await prisma.account.findFirst({
      where: { id: requesterId },
      include: {
        users: {
          select: {
            first_name: true,
            last_name: true,
            avatar: true,
          },
        },
      },
    });

    if (!requesterAccount) {
      throw new BadRequestException('Cuenta solicitante no encontrada.');
    }

    if (requesterAccount.role !== 'Adm') {
      throw new BadRequestException(
        'No cuentas con los permisos suficientes para realizar esta acción.',
      );
    }

    const targetAccount = await prisma.account.findFirst({
      where: { id },
      include: {
        users: {
          select: {
            first_name: true,
            last_name: true,
            avatar: true,
          },
        },
      },
    });

    if (!targetAccount) {
      throw new BadRequestException('Cuenta a eliminar no encontrada.');
    }

    if (['Deleted', 'Suspended'].includes(targetAccount.status)) {
      throw new BadRequestException(
        'Esta cuenta ya fue eliminada o suspendida anteriormente. Si necesita ayuda, por favor contacte al soporte: soporte@app-reservas.nextboost.tech',
      );
    }

    await prisma.account.update({
      where: { id },
      data: {
        status: 'Deleted',
      },
    });

    const user = targetAccount.users?.[0];

    const data: deleteAccountDtoAdmin = {
      email: targetAccount.email,
      first_name: user?.first_name || 'Usuario',
      last_name: user?.last_name || '',
      avatar: user?.avatar ?? undefined,
      adminName: `${requesterAccount.users[0].first_name} ${requesterAccount.users[0].last_name}`,
      adminAvatar: requesterAccount.users[0].avatar ?? undefined,
    };
    await this.emailRepository.sendAccountDeleteAdmin(data);
    return { message: 'La cuenta fue eliminada correctamente' };
  }
}
