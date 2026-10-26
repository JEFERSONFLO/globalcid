import {
    BadRequestException,
    Injectable,
    NotFoundException
} from '@nestjs/common';

import { randomBytes } from 'crypto';
import {
    ChangePassword,
    UpdateUserDto,
    UserResponse,
} from 'src/aplication/dtos/CompanyTenant/users/users.dto';
import { UsersRepository } from 'src/domain/repositories/panelbus/company-tenant/users/users.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';

import * as bcrypt from 'bcryptjs';
import { AccountCompany } from 'src/utils/admin-utils';
import { prisma } from 'src/lib/prisma';
@Injectable()
export class PrismaUsersRepository implements UsersRepository {

    constructor(private readonly emailservices: MailService,
    ) { }


    async updateAvatar(adminId: string, avatar: string) {
        const admin = AccountCompany(adminId);
        const updateAvatar = await prisma.companyUser.update({
            where: { id: (await admin).id },
            data: {
                avatar
            }
        })
        return updateAvatar.avatar

    }
    async findAll(query: any): Promise<any> { }
    async me(adminId: string): Promise<UserResponse> {
        const admin = AccountCompany(adminId);

        const user = await prisma.companyUser.findUnique({
            where: {
                companyId: (await admin).company.id,
                id: (await admin).id,
            },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                dni: true,
                address: true,
                email: true,
                phone: true,
                avatar: true,
                role: {
                    select: {
                        name: true,
                    },
                },
                company: {
                    select: {
                        type: true
                    }
                }
            },
        });

        return user as UserResponse;
    }

    async update_me(
        adminId: string,
        data: UpdateUserDto,
    ): Promise<{ message: string }> {
        const admin = AccountCompany(adminId);
        const user = await prisma.companyUser.update({
            where: {
                companyId: (await admin).company.id,
                id: (await admin).id,
            },
            data: {
                first_name: data.first_name,
                last_name: data.last_name,
                dni: data.dni,
                address: data.address,
                phone: data.phone,
            },
        });
        return { message: 'El usuario fue actualizado correctamente.' };
    }

    async resetPassword(adminId: string) {
        const admin = await prisma.companyUser.findUnique({
            where: { id: adminId },
        });
        const userdata = await prisma.companyUser.findUnique({
            where: { id: admin?.id },
        });
        if (!admin) throw new Error('Administrador no encontrado');

        const token = randomBytes(20).toString('hex');

        await prisma.companyUserPasswordReset.create({
            data: {
                companyUserId: admin.id,
                token,
                expiresAt: new Date(),
            },
        });
        const url = `https://globalcid.vynacode.com/Users/change-password/${token}`;
        // Enviar correo
        await this.emailservices.sendGenericEmail({
            to: admin.email,
            subject: 'Restablecer contraseña',
            template: 'resetPassword',
            context: {
                url,
                firstName: admin.first_name,
                lastName: admin.last_name,
                avatar: admin.avatar,
                email: admin.email,
            },
        });

        return { message: 'el correo fue enviado correctamente.' };
    }
    async validationsPassword(adminId: string, data: ChangePassword) {
        const admin = await prisma.companyUser.findUnique({
            where: { id: adminId },
        });
        if (!admin) throw new NotFoundException('Administrador no encontrado');

        const reset = await prisma.companyUserPasswordReset.findFirst({
            where: {
                companyUserId: admin.id,
                token: data.token,
                used: false,
            },
            orderBy: { createdAt: 'desc' },
        });

        if (!reset) throw new BadRequestException('Token inválido');

        // Validar expiración: 4 minutos
        const diffMinutes = (Date.now() - reset.expiresAt.getTime()) / (1000 * 60);
        if (diffMinutes > 4) throw new BadRequestException('Token expirado');

        // Actualizar contraseña
        const hashedPassword = await bcrypt.hash(data.password, 10);
        await prisma.companyUser.update({
            where: { id: admin.id },
            data: { password: hashedPassword },
        });

        // Marcar token como usado
        await prisma.companyUserPasswordReset.update({
            where: { id: reset.id },
            data: { used: true, codeValidate: true, token: null },
        });

        return { message: 'Contraseña actualizada correctamente' };
    }


}
