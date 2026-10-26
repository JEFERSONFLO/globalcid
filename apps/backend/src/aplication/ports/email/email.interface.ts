// src/aplication/ports/email/email.interface.ts
import { RecoverPassowrdDto } from 'src/aplication/dtos/email/RecoverPassowrd.dto';
import { ValidDeleteDto } from '../../dtos/email/validDelete/validDelete.dto';

export interface IEmailService {
  sendEmail(to: string, subject: string, body: string): Promise<void>;
  sendEmailValidDelete(data: ValidDeleteDto): Promise<void>;
  sendAccountDelete(data: ValidDeleteDto): Promise<void>;
  sendRecoverPassword(data: RecoverPassowrdDto): Promise<void>;

  // 👇 nuevos métodos de login
  sendLoginSuccess(email: string, ip: string, userAgent: string): Promise<void>;
  sendLoginFailed(email: string, ip: string, userAgent: string): Promise<void>;
  sendLoginVerificationCode(
    email: string,
    code: string,
    ipAddress: string,
    userAgent: string,
  ): Promise<void>;
}
