import { BadGatewayException, Injectable } from '@nestjs/common';
import { Account, FreeTripReason } from 'generated/prisma/client';
import { UserUpdateDto } from 'src/aplication/dtos/app/user/user.update.dto';
import { UserLocationInterface } from 'src/aplication/interfaces/app/user/user.location.interface';
import { User, UserAll } from 'src/domain/entities/user.entity';
import { UserRepository } from 'src/domain/repositories/app/user/user.repository';
import { prisma } from 'src/lib/prisma';
export function generateIndexId(): string {
  return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}
@Injectable()
export class PrismaUserRepository implements UserRepository {

  uploadAvatarUseCase: any;

  async create(
    user: Omit<User, 'id' | 'updated_at'> & {
      account_id: string;
      email: string;
    },
  ): Promise<User> {
    if (!user.account_id) {
      throw new Error('account_id is required to create user');
    }
    let indexId = generateIndexId();
    const created = await prisma.user.create({
      data: {
        account_id: user.account_id,
        first_name: user.first_name,
        last_name: user.last_name,
        created_at: new Date(),
        index_id: indexId,
        avatar: user.avatar
      },
    });

    return created as User;
  }



  async createFreeTrips(userId: string) {
    await prisma.freeTrip.createMany({
      data: [
        { userId, reason: FreeTripReason.WelcomeBonus },
        { userId, reason: FreeTripReason.WelcomeBonus },
      ],
      skipDuplicates: true,
    });

  }

  async updateAvatar(userId: string, avatarurl: string) {

    await prisma.user.update({
      where: { id: userId },
      data: {
        avatar: avatarurl
      }
    })
    return { message: "se actualizo de manera exitosa." }

  }
  async findById(id: string): Promise<User> {
    const user = await prisma.user.findUnique({
      where: { id: id },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        dni: true,
        avatar: true,
        created_at: true,
        updated_at: true,
        account: {
          select: {
            email: true,
            phone: true,
          },
        },
      },
    });
    return user as User;
  }

  async findAll(adminId: string): Promise<UserAll[]> {
    console.log('Entré a UserRepository.findAll');

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { account_id: { not: adminId } },
          { account: { role: { not: 'Adm' } } },
        ],
      },
      select: {
        id: true,
        index_id: true,
        first_name: true,
        last_name: true,
        avatar: true,
        created_at: true,
        updated_at: true,
        account: {
          select: {
            email: true,
            phone: true,
            role: true,
            status: true,
            created_at: true,
            sessions: {
              orderBy: {
                created_at: 'desc',
              },
              take: 1,
              select: {
                created_at: true,
              },
            },
          },
        },
      },
    });

    const formattedUsers: UserAll[] = users.map((u) => ({
      id: u.id,
      indexId: Number(u.index_id),
      avatar: u.avatar ?? null,
      name: `${u.first_name} ${u.last_name}`,
      email: u.account.email,
      role: u.account.role,
      status: u.account.status,
      lastLogin:
        u.account.sessions.length > 0
          ? u.account.sessions[0].created_at.toISOString()
          : 'Never',
      joinDate: u.account.created_at.toISOString(),
      phone: u.account.phone,
    }));

    console.log('Usuarios encontrados:', formattedUsers.length);
    return formattedUsers;
  }


  async findByAccountId(accountId: string): Promise<User> {
    const user = await prisma.user.findUnique({
      where: {
        account_id: accountId,
      },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        dni: true,
        created_at: true,
        avatar: true,
        account: {
          select: {
            id: true,
            email: true,
            phone: true,
          },
        },
      },
    });
    return user as User;
  }

  async findUpdateByAccountId(
    accountId: string,
    data: UserUpdateDto,
  ): Promise<{ account: Account | null; user: User | null }> {
    const { email, phone, dni, first_name, last_name, avatar } = data;

    let updatedAccount: Account | null = null;
    if (email || phone) {
      updatedAccount = await prisma.account.update({
        where: { id: accountId },
        data: {
          ...(email && { email }),
          ...(phone && { phone }),
        },
      });
    }

    let updatedUser: User | null = null;
    if (dni || first_name || last_name || avatar) {
      const prismaUser = await prisma.user.update({
        where: { account_id: accountId },
        data: {
          ...(dni && { dni }),
          ...(first_name && { first_name }),
          ...(last_name && { last_name }),
          ...(avatar && { avatar }),
        },
      });
      updatedUser = {
        ...prismaUser,
        dni: prismaUser.dni ?? undefined,
        avatar: prismaUser.avatar ?? undefined,
        address: prismaUser.address ?? undefined,
        profile_completed: prismaUser.profile_completed ?? undefined,
        updated_at: prismaUser.updated_at ?? undefined,
        created_at: prismaUser.created_at ?? undefined,
      } as User;
    }

    return {
      account: updatedAccount,
      user: updatedUser,
    };
  }

  async locationMy(id: string, data: UserLocationInterface) {
    const user = await prisma.user.findFirst({
      where: { account_id: id },
    });
    if (!user) {
      throw new BadGatewayException('usuario no encontrado');
    }
    await prisma.user.update({
      where: { id: user.id },
      data: {
        latitude: data.latitude,
        longitude: data.longitude,
      },
    });
    return { message: 'Ubicación actualizada correctamente' };
  }
}
