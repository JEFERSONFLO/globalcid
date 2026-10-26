// src/infrastructure/email/nodemailer-email.service.ts
import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { RecoverPassowrdDto } from 'src/aplication/dtos/email/RecoverPassowrd.dto';
import {
  deleteAccountDtoAdmin,
  ValidDeleteDto,
} from 'src/aplication/dtos/email/validDelete/validDelete.dto';
import { IEmailService } from 'src/aplication/ports/email/email.interface';

@Injectable()
export class MailService implements IEmailService {
  constructor(private mailerService: MailerService) { }

  async sendGenericEmail(params: {
    to: string;
    subject: string;
    template: string;
    context?: Record<string, any>;
    from?: string;
  }): Promise<void> {
    const { to, subject, template, context, from } = params;

    await this.mailerService.sendMail({
      to,
      ...(from ? { from } : {}),
      subject,
      template: `./${template}`,
      context: context || {},
    });
  }




  async sendEmail(to: string, subject: string, body: string): Promise<void> { }

  async sendEmailValidDelete(data: ValidDeleteDto): Promise<void> {
    const url = `https://crm-bracket-substitute-diagram.trycloudflare.com/account/send/${data.validationCode}`;
    await this.mailerService.sendMail({
      to: data.email,
      subject: `Confirmación de eliminación de cuenta del usuario ${data.first_name}`,
      template: './validDeleteAccount',
      context: {
        url,
        firstName: data.first_name,
        lastName: data.last_name,
        avatar: data.avatar,
        email: data.email,
      },
    });
  }

  async sendAccountDelete(data: ValidDeleteDto): Promise<void> {
    await this.mailerService.sendMail({
      to: data.email,
      subject: `Su cuenta fue eliminada correctamente, estimado, ${data.first_name}`,
      template: './deleteaccountsuccess',
      context: {
        firstName: data.first_name,
        lastName: data.last_name,
        avatar: data.avatar,
        email: data.email,
      },
    });
  }
  async sendAccountDeleteAdmin(data: deleteAccountDtoAdmin) {
    await this.mailerService.sendMail({
      to: data.email,
      subject:
        'Notificación: Tu cuenta ha sido eliminada por el equipo de App Reservas',
      template: './deleteaccountforadmin',
      context: {
        firstName: data.first_name,
        lastName: data.last_name,
        avatar: data.avatar,
        email: data.email,
        adminName: data.adminName,
        adminAvatar: data.adminAvatar,
      },
    });
  }
  async sendRecoverPassword(data: RecoverPassowrdDto) {
    await this.mailerService.sendMail({
      to: data.email,
      subject: 'Recupera el acceso a tu cuenta de App Reservas',
      template: './recoverpassword',
      context: {
        firstName: data.first_name,
        lastName: data.last_name,
        avatar: data.avatar,
        code: data.code,
        email: data.email,
      },
    });
  }

  async sendAdminRecoveryCode(
    email: string,
    code: string,
    profile: {
      firstName: string | null;
      lastName: string | null;
      avatar: string | null;
    },
  ): Promise<void> {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Código para restablecer tu contraseña de administrador',
      template: './recoverpassword',
      context: {
        firstName: profile.firstName ?? 'Administrador',
        lastName: profile.lastName ?? '',
        avatar: profile.avatar,
        email,
        code,
      },
    });
  }

  // 👇 NUEVOS MÉTODOS DE LOGIN
  async sendLoginSuccess(email: string, ip: string, userAgent: string) {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Nuevo inicio de sesión detectado',
      template: './loginsuccess',
      context: {
        email,
        ip,
        userAgent,
        date: new Date().toLocaleString(),
      },
    });
  }

  async sendLoginFailed(email: string, ip: string, userAgent: string) {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Alerta: Intento fallido de inicio de sesión',
      template: './loginfailed',
      context: {
        email,
        ip,
        userAgent,
        date: new Date().toLocaleString(),
      },
    });
  }

  async sendLoginVerificationCode(
    email: string,
    code: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<void> {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Código de verificación para tu inicio de sesión',
      template: './loginverification',
      context: {
        code,
        ipAddress,
        userAgent,
        expiresInMinutes: 15,
      },
    });
  }

  async sendMasterRoleTransferCode(
    email: string,
    code: string,
  ): Promise<void> {
    await this.mailerService.sendMail({
      to: email,
      subject: 'Código para transferir la administración maestra',
      template: './masterroletransfer',
      context: {
        code,
        expiresInMinutes: 15,
      },
    });
  }
}
