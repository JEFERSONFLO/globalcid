import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { generateOpaqueSession, hashOpaqueSession } from 'src/utils/auth/opaque-session';
import { LoginDto } from 'src/aplication/dtos/admin/login.dto';
import { Login } from 'src/domain/entities/login.entity';
import { LoginRepository } from 'src/domain/repositories/auth/login.repository';
import { MailService } from 'src/infrastructure/email/nodemailer-email.service';
import { prisma } from 'src/lib/prisma';

const MAX_PASSWORD_ATTEMPTS = 5;
const MAX_VERIFICATION_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const DUMMY_PASSWORD_HASH = '$2b$10$H0Pl1ffmDJ7d7Gdd3dYGL.SxHGg3nf8bCtb/MGZadegCiXBoe0rna';

@Injectable()
export class PrismaLoginAdminRepository implements LoginRepository {
  constructor(
    private readonly jwtService: JwtService,
    private readonly emailRepository: MailService,
  ) { }

  async login(logindto: LoginDto, ipAddress: string, userAgent: string): Promise<Login> {
    const account = await prisma.staffAccount.findUnique({
      where: { email: logindto.email },
      select: {
        id: true,
        status: true,
        password: true,
        email: true,
        failedLoginAttempts: true,
        lockUntil: true,
        loginVerificationCodeHash: true,
        loginVerificationExpiresAt: true,
        loginVerificationAttempts: true,
        staffUser: {
          select: {
            staffRole: {
              select: {
                isActive: true,
              },
            },
          },
        },
      },
    });

    if (!account) {
      await bcrypt.compare(logindto.password, DUMMY_PASSWORD_HASH);
      await this.recordLogin(null, ipAddress, userAgent, false);
      throw this.invalidCredentials();
    }

    const isPasswordValid = await bcrypt.compare(
      logindto.password,
      account.password ?? DUMMY_PASSWORD_HASH,
    );

    if (!isPasswordValid) {
      await this.recordLogin(account.id, ipAddress, userAgent, false);

      if (account.status === 'Active') {
        await this.registerFailedPassword(account.id);
      }

      throw this.invalidCredentials();
    }

    if (account.status !== 'Active') {
      await this.recordLogin(account.id, ipAddress, userAgent, false);
      throw this.invalidCredentials();
    }

    if (account.staffUser?.staffRole?.isActive === false) {
      await this.recordLogin(account.id, ipAddress, userAgent, false);
      throw this.invalidCredentials();
    }

    const now = new Date();
    const isLocked = Boolean(account.lockUntil && account.lockUntil > now);

    if (isLocked) {
      if (!logindto.verification_code) {
        if (
          !account.loginVerificationCodeHash ||
          !account.loginVerificationExpiresAt ||
          account.loginVerificationExpiresAt <= now ||
          account.loginVerificationAttempts >= MAX_VERIFICATION_ATTEMPTS
        ) {
          await this.createLoginVerificationChallenge(
            account.id,
            account.email,
            ipAddress,
            userAgent,
            now,
          );
        }

        throw new ForbiddenException({
          code: 'LOGIN_VERIFICATION_REQUIRED',
          message: 'Se requiere el código enviado a tu correo.',
        });
      }

      await this.validateVerificationCode(account, logindto.verification_code, now);
    } else if (
      account.failedLoginAttempts > 0 ||
      account.lockUntil ||
      account.loginVerificationCodeHash
    ) {
      await this.clearLoginProtection(account.id);
    }

    await this.recordLogin(account.id, ipAddress, userAgent, true);
    return this.createSession(account, logindto.remember_session, ipAddress, userAgent);
  }

  async validateAdminToken(token: string) {
    const session = await prisma.staffSession.findUnique({
      where: { session_token: hashOpaqueSession(token) },
      select: {
        id: true,
        is_active: true,
        expires_at: true,
        account: {
          select: {
            status: true,
            staffUser: {
              select: {
                staffRole: {
                  select: {
                    isActive: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (
      !session ||
      !session.is_active ||
      session.expires_at < new Date() ||
      session.account.status !== 'Active' ||
      !session.account.staffUser?.staffRole?.isActive
    ) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    return session;
  }

  async logoutAdmin(token: string) {
    const session = await prisma.staffSession.findUnique({
      where: { session_token: hashOpaqueSession(token) },
    });

    if (!session || !session.is_active) {
      return true;
    }

    await prisma.staffSession.update({
      where: { id: session.id },
      data: { is_active: false },
    });

    return true;
  }

  private invalidCredentials(): UnauthorizedException {
    return new UnauthorizedException({
      code: 'INVALID_CREDENTIALS',
      message: 'Credenciales inválidas',
    });
  }

  private invalidVerificationCode(): UnauthorizedException {
    return new UnauthorizedException({
      code: 'INVALID_VERIFICATION_CODE',
      message: 'Código inválido o expirado',
    });
  }

  private async recordLogin(
    accountId: string | null,
    ipAddress: string,
    userAgent: string,
    success: boolean,
  ): Promise<void> {
    await prisma.staffLoginLog.create({
      data: {
        account_id: accountId,
        login_time: new Date(),
        ip_address: ipAddress,
        user_agent: userAgent,
        success,
      },
    });
  }

  private async registerFailedPassword(accountId: string): Promise<void> {
    const failed = await prisma.staffAccount.update({
      where: { id: accountId },
      data: {
        failedLoginAttempts: { increment: 1 },
        lastFailedLoginAt: new Date(),
      },
      select: { failedLoginAttempts: true },
    });

    if (failed.failedLoginAttempts !== MAX_PASSWORD_ATTEMPTS) {
      return;
    }

    await prisma.staffAccount.update({
      where: { id: accountId },
      data: {
        lockUntil: new Date(Date.now() + LOCK_DURATION_MS),
      },
    });
  }

  private async createLoginVerificationChallenge(
    accountId: string,
    email: string,
    ipAddress: string,
    userAgent: string,
    now: Date,
  ): Promise<void> {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(now.getTime() + LOCK_DURATION_MS);

    await prisma.staffAccount.update({
      where: { id: accountId },
      data: {
        loginVerificationCodeHash: codeHash,
        loginVerificationExpiresAt: expiresAt,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: now,
      },
    });

    try {
      const emailss = await this.emailRepository.sendLoginVerificationCode(email, code, ipAddress, userAgent);
      console.log(`Código de verificación de login enviado para la cuenta ${accountId}, email: ${emailss}`);

    } catch (error) {
      console.error(
        `No se pudo enviar el código de verificación de login para la cuenta ${accountId},error: ${error}`,
      );
    }
  }

  private async validateVerificationCode(
    account: {
      id: string;
      loginVerificationCodeHash: string | null;
      loginVerificationExpiresAt: Date | null;
      loginVerificationAttempts: number;
    },
    code: string,
    now: Date,
  ): Promise<void> {
    if (
      !account.loginVerificationCodeHash ||
      !account.loginVerificationExpiresAt ||
      account.loginVerificationExpiresAt <= now ||
      account.loginVerificationAttempts >= MAX_VERIFICATION_ATTEMPTS
    ) {
      throw this.invalidVerificationCode();
    }

    const isValid = await bcrypt.compare(code, account.loginVerificationCodeHash);

    if (!isValid) {
      const updated = await prisma.staffAccount.update({
        where: { id: account.id },
        data: { loginVerificationAttempts: { increment: 1 } },
        select: { loginVerificationAttempts: true },
      });

      if (updated.loginVerificationAttempts >= MAX_VERIFICATION_ATTEMPTS) {
        await prisma.staffAccount.update({
          where: { id: account.id },
          data: {
            loginVerificationCodeHash: null,
            loginVerificationExpiresAt: null,
          },
        });
      }

      throw this.invalidVerificationCode();
    }

    await this.clearLoginProtection(account.id);
  }

  private async clearLoginProtection(accountId: string): Promise<void> {
    await prisma.staffAccount.update({
      where: { id: accountId },
      data: {
        failedLoginAttempts: 0,
        lastFailedLoginAt: null,
        lockUntil: null,
        loginVerificationCodeHash: null,
        loginVerificationExpiresAt: null,
        loginVerificationAttempts: 0,
        loginVerificationSentAt: null,
      },
    });
  }

  private async createSession(
    account: { id: string; email: string },
    rememberSession: boolean,
    ipAddress: string,
    userAgent: string,
  ): Promise<Login> {
    await prisma.staffSession.updateMany({
      where: {
        account_id: account.id,
        is_active: true,
      },
      data: { is_active: false },
    });

    const sessionDuration = rememberSession ? 20 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + sessionDuration);
    const { token, digest } = generateOpaqueSession();

    await prisma.staffSession.create({
      data: {
        account_id: account.id,
        session_token: digest,
        expires_at: expiresAt,
        is_active: true,
      },
    });

    return { access_token: token } as Login;
  }
}
