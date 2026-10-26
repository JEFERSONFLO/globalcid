import {
  UnauthorizedException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserAdminRepository } from 'src/domain/repositories/admin/user/user.admin.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { prisma } from 'src/lib/prisma';

@Injectable()
export class PrismaUserAdminRepository implements UserAdminRepository {

  constructor(private readonly emailRepository: MailService) { }

  async accountValid(admin: string) {
    const user = await prisma.account.findUnique({
      where: { id: admin },
    });
    if (!user || user.role !== 'Adm') {
      throw new ForbiddenException(
        'No tienes permiso para realizar esta acción.',
      );
    }
  }
  async suspendUser(admin: string, id: string): Promise<void> {
    await this.accountValid(admin);

    const user = await prisma.user.findUnique({
      where: { index_id: id },
      select: { id: true },
    });

    if (!user) throw new ForbiddenException('User not found');

    const account = await prisma.account.findFirst({
      where: { users: { some: { id: user.id } } },
      select: { id: true, status: true },
    });

    if (!account) throw new ForbiddenException('Account not found');

    const newStatus = account.status === 'Suspended' ? 'Active' : 'Suspended';

    await prisma.account.update({
      where: { id: account.id },
      data: { status: newStatus },
    });
  }

  async deleteUser(admin: string, id: string): Promise<void> {
    await this.accountValid(admin);

    const user = await prisma.user.findUnique({
      where: { index_id: id },
      select: { id: true },
    });

    if (!user) throw new ForbiddenException('User not found');

    const account = await prisma.account.findFirst({
      where: { users: { some: { id: user.id } } },
      select: { id: true, status: true },
    });

    if (!account) throw new ForbiddenException('Account not found');

    const newStatus = account.status === 'Deleted' ? 'Active' : 'Deleted';

    await prisma.account.update({
      where: { id: account.id },
      data: { status: newStatus },
    });
  }

}
