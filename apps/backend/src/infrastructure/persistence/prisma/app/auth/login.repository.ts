import {
  UnauthorizedException,
  Injectable,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Login } from 'src/domain/entities/login.entity';
import { LoginRepository } from 'src/domain/repositories/auth/login.repository';
import { JwtService } from '@nestjs/jwt';
import { prisma } from 'src/lib/prisma';
import { LoginDto } from 'src/aplication/dtos/app/app.login.dto';
import { hashSessionToken } from 'src/utils/auth/session-token.util';

const DUMMY_PASSWORD_HASH =
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

@Injectable()
export class PrismaLoginRepository implements LoginRepository {
  constructor(private readonly jwtService: JwtService) { }

  async login(
    dto: LoginDto,
    ipAddress: string,
    userAgent: string,

  ): Promise<Login> {
    const now = new Date();


    // 1️⃣ Buscar cuenta
    const account = await prisma.account.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
      select: {
        id: true,
        email: true,
        password: true,
        role: true,
        status: true,
        failedLoginAttempts: true,
        lockUntil: true,
      },
    });

    if (!account || account.status !== 'Active') {
      await bcrypt.compare(dto.password, DUMMY_PASSWORD_HASH);
      prisma.loginLog
        .create({
          data: {
            account_id: null,
            login_time: now,
            ip_address: ipAddress,
            user_agent: userAgent,
            success: false,
          },
        })
        .catch(() => { });

      throw new UnauthorizedException('Credenciales incorrectas');
    }

    if (account.lockUntil && account.lockUntil > now) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    // 2️⃣ Validar contraseña
    let isPasswordValid = false;
    if (!account.password) {
      await bcrypt.compare(dto.password, DUMMY_PASSWORD_HASH);
      isPasswordValid = false;
    } else {
      isPasswordValid = await bcrypt.compare(dto.password, account.password);
    }

    if (!isPasswordValid) {
      const previousAttempts =
        account.lockUntil && account.lockUntil <= now
          ? 0
          : Math.max(account.failedLoginAttempts, 0);
      const failedLoginAttempts = previousAttempts + 1;
      const lockUntil =
        failedLoginAttempts >= 5
          ? new Date(now.getTime() + 15 * 60 * 1000)
          : null;
      await prisma.account.update({
        where: { id: account.id },
        data: {
          failedLoginAttempts,
          lastFailedLoginAt: now,
          lockUntil,
        },
      });
      prisma.loginLog
        .create({
          data: {
            account_id: account.id,
            login_time: now,
            ip_address: ipAddress,
            user_agent: userAgent,
            success: false,
          },
        })
        .catch(() => { });

      throw new UnauthorizedException('Credenciales incorrectas');
    }

    // 3️⃣ JWT
    const SEVEN_DAYS = 60 * 60 * 24 * 7;
    const expiresAt = new Date(Date.now() + SEVEN_DAYS * 1000);

    const token = this.jwtService.sign(
      {
        id: account.id,
        email: account.email,
        role: account.role,
      },
      { expiresIn: SEVEN_DAYS },
    );

    // 4️⃣ Log exitoso (async, no bloqueante)
    prisma.loginLog
      .create({
        data: {
          account_id: account.id,
          login_time: now,
          ip_address: ipAddress,
          user_agent: userAgent,
          success: true,
        },
      })
      .catch(() => { });

    // 5️⃣ Reemplazar la sesión de forma secuencial y atómica.
    await prisma.$transaction(async (tx) => {
      await tx.account.update({
        where: { id: account.id },
        data: {
          failedLoginAttempts: 0,
          lastFailedLoginAt: null,
          lockUntil: null,
          last_login: now,
        },
      });
      await tx.session.updateMany({
        where: {
          account_id: account.id,
          is_active: true,
        },
        data: {
          is_active: false,
        },
      });
      await tx.session.create({
        data: {
          account_id: account.id,
          session_token: hashSessionToken(token),
          expires_at: expiresAt,
          is_active: true,
        },
      });
    });

    // 6️⃣ Respuesta
    return {
      access_token: token,
    };
  }
}
